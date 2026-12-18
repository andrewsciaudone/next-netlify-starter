import type { LatLng } from './types';

const R_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Local flat projection (km) around `ref`. Good enough at trip scale. */
function toXY(p: LatLng, ref: LatLng) {
  return {
    x: rad(p.lng - ref.lng) * Math.cos(rad(ref.lat)) * R_KM,
    y: rad(p.lat - ref.lat) * R_KM,
  };
}

/**
 * How far along the origin→destination line `p` sits.
 * 0 = at origin, 1 = at destination, negative = behind the origin.
 */
export function progressAlong(origin: LatLng, destination: LatLng, p: LatLng): number {
  const d = toXY(destination, origin);
  const q = toXY(p, origin);
  const len2 = d.x * d.x + d.y * d.y;
  if (len2 === 0) return 0;
  return (q.x * d.x + q.y * d.y) / len2;
}

/**
 * Fraction of `b`'s points that lie within `radiusM` of any point of `a`,
 * ignoring points within `ignoreNearM` of the shared joint (b[0]) so the
 * parking-lot in/out doesn't count as "same road".
 */
export function overlapRatio(a: LatLng[], b: LatLng[], radiusM = 30, ignoreNearM = 150): number {
  if (a.length === 0 || b.length === 0) return 0;
  const joint = b[0];
  const radiusKm = radiusM / 1000;
  const ignoreKm = ignoreNearM / 1000;
  let considered = 0;
  let overlapping = 0;
  for (const p of b) {
    if (haversineKm(p, joint) < ignoreKm) continue;
    considered++;
    for (const q of a) {
      if (haversineKm(p, q) <= radiusKm) {
        overlapping++;
        break;
      }
    }
  }
  return considered === 0 ? 0 : overlapping / considered;
}

/** Keep every nth point (plus the last) so encoded URLs stay short. */
export function downsample(points: LatLng[], maxPoints: number): LatLng[] {
  if (points.length <= maxPoints) return points;
  const step = Math.ceil(points.length / (maxPoints - 1));
  const out: LatLng[] = [];
  for (let i = 0; i < points.length; i += step) out.push(points[i]);
  const last = points[points.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}

/** Google encoded polyline. precision 5 for Static Images, 6 for Search Box routes. */
export function encodePolyline(points: LatLng[], precision = 5): string {
  const factor = 10 ** precision;
  let lastLat = 0;
  let lastLng = 0;
  let out = '';
  const enc = (v: number) => {
    let n = v < 0 ? ~(v << 1) : v << 1;
    let s = '';
    while (n >= 0x20) {
      s += String.fromCharCode((0x20 | (n & 0x1f)) + 63);
      n >>= 5;
    }
    return s + String.fromCharCode(n + 63);
  };
  for (const p of points) {
    const lat = Math.round(p.lat * factor);
    const lng = Math.round(p.lng * factor);
    out += enc(lat - lastLat) + enc(lng - lastLng);
    lastLat = lat;
    lastLng = lng;
  }
  return out;
}
