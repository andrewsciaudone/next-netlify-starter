import { downsample, encodePolyline } from '../geo';
import { STOP_CATALOG } from '../stopCatalog';
import type { LatLng, Poi, Route, SearchAlongRouteFn, StopCategory } from '../types';

const BASE = 'https://api.mapbox.com/search/searchbox/v1';

interface MbFeature {
  geometry?: { coordinates: [number, number] };
  properties: {
    mapbox_id: string;
    name: string;
    full_address?: string;
    address?: string;
    place_formatted?: string;
    coordinates?: { latitude: number; longitude: number };
  };
}
export interface MbFeatureCollection {
  features?: MbFeature[];
}

function featureLocation(f: MbFeature): LatLng | null {
  const c = f.properties.coordinates;
  if (c) return { lat: c.latitude, lng: c.longitude };
  if (f.geometry) return { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
  return null;
}

/** Search Box /category response → Poi[] tagged with our category. */
export function parseCategoryResponse(json: MbFeatureCollection, category: StopCategory): Poi[] {
  const out: Poi[] = [];
  for (const f of json.features ?? []) {
    const location = featureLocation(f);
    if (!location || !f.properties.mapbox_id) continue;
    out.push({
      id: f.properties.mapbox_id,
      name: f.properties.name,
      location,
      category,
      address: f.properties.full_address ?? f.properties.address ?? f.properties.place_formatted,
    });
  }
  return out;
}

async function getJson(fetchFn: typeof fetch, url: string) {
  const res = await fetchFn(url);
  if (!res.ok) throw new Error(`Search failed: HTTP ${res.status}`);
  return res.json();
}

/**
 * Category search along the route (Search Box "search along route", isochrone mode),
 * falling back to proximity searches at a few points on the route if that fails.
 */
export function createSearchAlongRoute(token: string, fetchFn: typeof fetch = fetch): SearchAlongRouteFn {
  return async (category: StopCategory, route: Route) => {
    const spec = STOP_CATALOG[category];
    const results: Poi[] = [];
    for (const mbCategory of spec.mapboxCategories) {
      try {
        const params = new URLSearchParams({
          access_token: token,
          limit: '10',
          route: encodePolyline(downsample(route.geometry, 60), 6),
          route_geometry: 'polyline6',
          sar_type: 'isochrone',
          time_deviation: '15',
        });
        const json = await getJson(fetchFn, `${BASE}/category/${mbCategory}?${params.toString()}`);
        results.push(...parseCategoryResponse(json, category));
      } catch {
        // Fallback: proximity search at 25/50/75% of the route.
        const g = route.geometry;
        const samples = [0.25, 0.5, 0.75].map((f) => g[Math.floor((g.length - 1) * f)]).filter(Boolean);
        for (const p of samples) {
          try {
            const params = new URLSearchParams({
              access_token: token,
              limit: '5',
              proximity: `${p.lng},${p.lat}`,
            });
            const json = await getJson(fetchFn, `${BASE}/category/${mbCategory}?${params.toString()}`);
            results.push(...parseCategoryResponse(json, category));
          } catch {
            // Give up on this sample quietly. There are other gas stations.
          }
        }
      }
    }
    return results;
  };
}

// ---- Destination autocomplete (suggest → retrieve) ----

export interface Suggestion {
  id: string;
  name: string;
  subtitle: string;
}

export async function suggestPlaces(
  token: string,
  query: string,
  sessionToken: string,
  proximity?: LatLng,
  fetchFn: typeof fetch = fetch,
): Promise<Suggestion[]> {
  const params = new URLSearchParams({
    access_token: token,
    q: query,
    session_token: sessionToken,
    limit: '6',
    language: 'en',
  });
  if (proximity) params.set('proximity', `${proximity.lng},${proximity.lat}`);
  const json = await getJson(fetchFn, `${BASE}/suggest?${params.toString()}`);
  return (json.suggestions ?? []).map((s: any) => ({
    id: s.mapbox_id,
    name: s.name,
    subtitle: s.full_address ?? s.place_formatted ?? '',
  }));
}

export async function retrievePlace(
  token: string,
  id: string,
  sessionToken: string,
  fetchFn: typeof fetch = fetch,
): Promise<{ name: string; location: LatLng; address?: string }> {
  const params = new URLSearchParams({ access_token: token, session_token: sessionToken });
  const json = (await getJson(fetchFn, `${BASE}/retrieve/${encodeURIComponent(id)}?${params.toString()}`)) as MbFeatureCollection;
  const f = json.features?.[0];
  const location = f && featureLocation(f);
  if (!f || !location) throw new Error('Place not found');
  return { name: f.properties.name, location, address: f.properties.full_address };
}

export function newSessionToken(): string {
  // Not crypto. Just needs to be unique-ish per search session for billing grouping.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
