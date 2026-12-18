import { downsample, encodePolyline } from '../geo';
import type { LatLng } from '../types';

/**
 * Mapbox Static Images URL with the route drawn as a path and numbered pins for stops.
 * Static images keep the app runnable in Expo Go (no native map SDK needed).
 */
export function staticMapUrl(opts: {
  token: string;
  route: LatLng[];
  origin: LatLng;
  destination: LatLng;
  stops: LatLng[];
  width: number;
  height: number;
  accentHex: string; // without '#'
}): string {
  const { token, origin, destination, stops, accentHex } = opts;
  const width = Math.min(1280, Math.round(opts.width));
  const height = Math.min(1280, Math.round(opts.height));
  const pin = (label: string, color: string, p: LatLng) =>
    `pin-s-${label}+${color}(${p.lng.toFixed(5)},${p.lat.toFixed(5)})`;
  // Path first, so pins draw on top. Keep the polyline short enough for URL limits.
  const path = `path-5+${accentHex}-0.95(${encodeURIComponent(encodePolyline(downsample(opts.route, 120), 5))})`;
  const overlays = [
    path,
    pin('a', '121212', origin),
    ...stops.map((s, i) => pin(String(i + 1), accentHex, s)),
    pin('b', '121212', destination),
  ].join(',');
  const params = new URLSearchParams({ access_token: token, padding: '50', logo: 'true' });
  return `https://api.mapbox.com/styles/v1/mapbox/light-v11/static/${overlays}/auto/${width}x${height}@2x?${params.toString()}`;
}
