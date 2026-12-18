import type { DirectionsFn, LatLng, Leg, Route } from '../types';

const BASE = 'https://api.mapbox.com/directions/v5/mapbox';

type Coord = [number, number]; // [lng, lat]

interface MbStep {
  name?: string;
  geometry?: { coordinates: Coord[] };
}
interface MbLeg {
  duration: number;
  distance: number;
  steps?: MbStep[];
}
interface MbRoute {
  duration: number;
  distance: number;
  geometry: { coordinates: Coord[] };
  legs: MbLeg[];
}
export interface MbDirectionsResponse {
  code: string;
  message?: string;
  routes?: MbRoute[];
}

const toLatLng = ([lng, lat]: Coord): LatLng => ({ lat, lng });

function parseLeg(leg: MbLeg): Leg {
  const geometry: LatLng[] = [];
  const roadNames: string[] = [];
  for (const step of leg.steps ?? []) {
    for (const c of step.geometry?.coordinates ?? []) geometry.push(toLatLng(c));
    const name = (step.name ?? '').trim();
    if (name && roadNames[roadNames.length - 1] !== name) roadNames.push(name);
  }
  return { durationSec: leg.duration, distanceM: leg.distance, geometry, roadNames };
}

/** Mapbox Directions JSON (geometries=geojson, steps=true) → our Route. */
export function parseDirectionsResponse(json: MbDirectionsResponse): Route {
  if (json.code !== 'Ok' || !json.routes?.length) {
    throw new Error(`Directions failed: ${json.code}${json.message ? ` – ${json.message}` : ''}`);
  }
  const r = json.routes[0];
  return {
    durationSec: r.duration,
    distanceM: r.distance,
    geometry: r.geometry.coordinates.map(toLatLng),
    legs: r.legs.map(parseLeg),
  };
}

export function directionsUrl(token: string, coords: LatLng[], profile = 'driving-traffic'): string {
  const path = coords.map((c) => `${c.lng.toFixed(6)},${c.lat.toFixed(6)}`).join(';');
  const params = new URLSearchParams({
    access_token: token,
    geometries: 'geojson',
    overview: 'full',
    steps: 'true',
  });
  return `${BASE}/${profile}/${path}?${params.toString()}`;
}

export function createMapboxDirections(
  token: string,
  fetchFn: typeof fetch = fetch,
  profile = 'driving-traffic',
): DirectionsFn {
  return async (coords) => {
    const res = await fetchFn(directionsUrl(token, coords, profile));
    const json = (await res.json()) as MbDirectionsResponse;
    if (!res.ok) {
      throw new Error(`Directions failed: HTTP ${res.status}${json.message ? ` – ${json.message}` : ''}`);
    }
    return parseDirectionsResponse(json);
  };
}
