import type { LatLng, PlanResult } from './types';

const ll = (p: LatLng) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;

/**
 * Google Maps universal link with waypoints. Opens the Google Maps app if
 * installed, otherwise the browser. Waypoints are capped at 8 by planDelay.
 */
export function googleMapsUrl(origin: LatLng, destination: LatLng, waypoints: LatLng[]): string {
  const params = new URLSearchParams({
    api: '1',
    origin: ll(origin),
    destination: ll(destination),
    travelmode: 'driving',
  });
  if (waypoints.length) params.set('waypoints', waypoints.map(ll).join('|'));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** Apple Maps link to a single destination (Apple's URL scheme has no multi-stop support). */
export function appleMapsUrl(destination: LatLng, label?: string): string {
  const params = new URLSearchParams({ daddr: ll(destination), dirflg: 'd' });
  if (label) params.set('q', label);
  return `https://maps.apple.com/?${params.toString()}`;
}

export function googleMapsUrlForPlan(plan: PlanResult, origin: LatLng, destination: LatLng): string {
  return googleMapsUrl(origin, destination, plan.stops.map((s) => s.poi.location));
}

/** Where Apple Maps should go next: first stop the user hasn't reached yet, else the destination. */
export function nextAppleLeg(plan: PlanResult, destination: LatLng, destinationName: string, now: Date) {
  const next = plan.stops.find((s) => s.leaveAt.getTime() > now.getTime());
  return next
    ? { url: appleMapsUrl(next.poi.location, next.poi.name), name: next.poi.name }
    : { url: appleMapsUrl(destination, destinationName), name: destinationName };
}
