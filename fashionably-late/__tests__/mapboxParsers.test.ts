import { encodePolyline } from '../lib/geo';
import { createMapboxDirections, directionsUrl, parseDirectionsResponse } from '../lib/mapbox/directions';
import { createSearchAlongRoute, parseCategoryResponse } from '../lib/mapbox/search';
import { fakeRoute, ORIGIN, DESTINATION } from './fixtures/fakeMapbox';
import { CATEGORY_GAS, DIRECTIONS_NO_ROUTE, DIRECTIONS_TWO_LEGS } from './fixtures/mapboxResponses';

const jsonResponse = (body: unknown, status = 200) =>
  ({ ok: status < 400, status, json: async () => body }) as unknown as Response;

describe('Mapbox Directions parsing', () => {
  it('parses legs, geometry and deduped road names', () => {
    const r = parseDirectionsResponse(DIRECTIONS_TWO_LEGS);
    expect(r.durationSec).toBeCloseTo(1260.4);
    expect(r.legs).toHaveLength(2);
    expect(r.legs[0].roadNames).toEqual(['Congress Street', 'I-93 South']);
    expect(r.legs[1].roadNames).toEqual(['I-93 South', 'Granite Avenue']);
    expect(r.geometry[0]).toEqual({ lat: 42.36, lng: -71.06 });
  });

  it('throws on NoRoute', () => {
    expect(() => parseDirectionsResponse(DIRECTIONS_NO_ROUTE)).toThrow(/NoRoute/);
  });

  it('builds a lng,lat URL and calls fetch', async () => {
    const url = directionsUrl('tok', [ORIGIN, DESTINATION]);
    expect(url).toContain('/driving-traffic/-71.060000,42.360000;-71.060000,42.200000?');
    expect(url).toContain('steps=true');
    const fetchFn = jest.fn(async () => jsonResponse(DIRECTIONS_TWO_LEGS));
    const r = await createMapboxDirections('tok', fetchFn as any)([ORIGIN, DESTINATION]);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(r.legs).toHaveLength(2);
  });
});

describe('Mapbox Search parsing', () => {
  it('parses features and skips ones without coordinates', () => {
    const pois = parseCategoryResponse(CATEGORY_GAS, 'gas');
    expect(pois.map((p) => p.name)).toEqual(['Shell', 'Mobil']);
    expect(pois[1].location).toEqual({ lat: 42.25, lng: -71.09 });
    expect(pois[1].address).toBe('Milton, MA');
  });

  it('uses search-along-route, falling back to proximity on error', async () => {
    const urls: string[] = [];
    const fetchFn = jest.fn(async (url: string) => {
      urls.push(url);
      return url.includes('sar_type') ? jsonResponse({}, 400) : jsonResponse(CATEGORY_GAS);
    });
    const pois = await createSearchAlongRoute('tok', fetchFn as any)('gas', fakeRoute([ORIGIN, DESTINATION]));
    expect(urls[0]).toContain('/category/gas_station?');
    expect(urls[0]).toContain('sar_type=isochrone');
    expect(urls.slice(1).every((u) => u.includes('proximity='))).toBe(true);
    expect(pois.length).toBeGreaterThan(0);
  });
});

describe('encodePolyline', () => {
  it('matches the reference example', () => {
    // Example from Google's polyline algorithm docs.
    const pts = [
      { lat: 38.5, lng: -120.2 },
      { lat: 40.7, lng: -120.95 },
      { lat: 43.252, lng: -126.453 },
    ];
    expect(encodePolyline(pts, 5)).toBe('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
  });
});
