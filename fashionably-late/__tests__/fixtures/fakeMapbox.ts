/**
 * Scripted fakes for planDelay tests. Durations come from straight-line distance
 * with a road factor, so results are deterministic and roughly realistic.
 */
import { haversineKm } from '../../lib/geo';
import type { DirectionsFn, LatLng, Leg, Poi, Route, SearchAlongRouteFn, StopCategory } from '../../lib/types';

export const ORIGIN: LatLng = { lat: 42.36, lng: -71.06 };
export const DESTINATION: LatLng = { lat: 42.2, lng: -71.06 }; // ~17.8 km due south

const FAKE_ROAD_FACTOR = 1.3;
const FAKE_SPEED_KMH = 45;

function interpolate(a: LatLng, b: LatLng, n = 12): LatLng[] {
  return Array.from({ length: n + 1 }, (_, i) => ({
    lat: a.lat + ((b.lat - a.lat) * i) / n,
    lng: a.lng + ((b.lng - a.lng) * i) / n,
  }));
}

export function fakeLeg(a: LatLng, b: LatLng, roadNames?: string[]): Leg {
  const km = haversineKm(a, b) * FAKE_ROAD_FACTOR;
  return {
    durationSec: (km / FAKE_SPEED_KMH) * 3600,
    distanceM: km * 1000,
    geometry: interpolate(a, b),
    roadNames: roadNames ?? [`Rd ${a.lat.toFixed(3)}`, `Rd ${b.lat.toFixed(3)}`],
  };
}

export function fakeRoute(coords: LatLng[]): Route {
  const legs: Leg[] = [];
  for (let i = 0; i + 1 < coords.length; i++) legs.push(fakeLeg(coords[i], coords[i + 1]));
  return {
    durationSec: legs.reduce((s, l) => s + l.durationSec, 0),
    distanceM: legs.reduce((s, l) => s + l.distanceM, 0),
    geometry: legs.flatMap((l) => l.geometry),
    legs,
  };
}

export interface FakeDirections extends DirectionsFn {
  calls: LatLng[][];
}

export function makeFakeDirections(override?: (coords: LatLng[]) => Route | undefined): FakeDirections {
  const calls: LatLng[][] = [];
  const fn = (async (coords: LatLng[]) => {
    calls.push(coords);
    return override?.(coords) ?? fakeRoute(coords);
  }) as FakeDirections;
  fn.calls = calls;
  return fn;
}

const poi = (id: string, category: StopCategory, name: string, lat: number, lng: number): Poi => ({
  id,
  category,
  name,
  location: { lat, lng },
});

/** POIs scattered around the corridor, 1–5 km off the straight line. */
export const CORRIDOR_POIS: Poi[] = [
  poi('gas-1', 'gas', 'Shell', 42.33, -71.04),
  poi('gas-2', 'gas', 'Mobil', 42.25, -71.09),
  poi('gift-1', 'gift', 'Target', 42.3, -71.1),
  poi('gift-2', 'gift', 'CVS Pharmacy', 42.23, -71.02),
  poi('gift-3', 'gift', 'Walgreens', 42.34, -71.11),
  poi('wash-1', 'carwash', 'Sparkle Car Wash', 42.28, -71.0),
  poi('wash-2', 'carwash', 'Wash Depot', 42.21, -71.12),
  poi('coffee-1', 'coffee', "Dunkin'", 42.35, -71.02),
  poi('coffee-2', 'coffee', 'Starbucks', 42.27, -71.11),
  poi('coffee-3', 'coffee', 'Local Beans', 42.22, -71.08),
  poi('park-1', 'scenic', 'Arnold Arboretum', 42.3, -71.12),
  poi('park-2', 'scenic', 'Blue Hills Reservation', 42.22, -71.11),
  poi('park-3', 'scenic', 'Castle Island Park', 42.37, -71.0), // behind the origin: an "away" stop
];

export function makeFakeSearch(pois: Poi[] = CORRIDOR_POIS, failing: StopCategory[] = []): SearchAlongRouteFn {
  return async (category) => {
    if (failing.includes(category)) throw new Error('search down');
    return pois.filter((p) => p.category === category);
  };
}

export const directMinutes = () => fakeRoute([ORIGIN, DESTINATION]).durationSec / 60;
