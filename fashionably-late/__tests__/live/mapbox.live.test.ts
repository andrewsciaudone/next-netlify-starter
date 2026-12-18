/**
 * @jest-environment node
 *
 * Live smoke test against the real Mapbox APIs. Skipped unless MAPBOX_LIVE=1 and
 * EXPO_PUBLIC_MAPBOX_TOKEN are set:
 *
 *   MAPBOX_LIVE=1 npm run test:live
 *
 * It prints what it finds (per-category hit counts, whether search-along-route
 * or the proximity fallback answered, and a full sample plan) so mismatched
 * category ids or parameters show up quickly.
 */
import { createMapboxDirections } from '../../lib/mapbox/directions';
import { createSearchAlongRoute, newSessionToken, retrievePlace, suggestPlaces } from '../../lib/mapbox/search';
import { staticMapUrl } from '../../lib/mapbox/staticMap';
import { planDelay } from '../../lib/planDelay';
import { STOP_CATALOG, STOP_CATEGORIES } from '../../lib/stopCatalog';
import type { LatLng } from '../../lib/types';

// Read via a computed key: babel-preset-expo rewrites literal `process.env.EXPO_PUBLIC_*` reads.
const env = process.env as Record<string, string | undefined>;
const TOKEN = env['EXPO_PUBLIC_' + 'MAPBOX_TOKEN'] ?? '';
const LIVE = process.env.MAPBOX_LIVE === '1' && TOKEN.length > 0;
const d = LIVE ? describe : describe.skip;

// Downtown Boston → Quincy. Override with LIVE_ORIGIN / LIVE_DEST="lat,lng".
const parse = (s: string | undefined, fallback: LatLng): LatLng => {
  if (!s) return fallback;
  const [lat, lng] = s.split(',').map(Number);
  return { lat, lng };
};
const ORIGIN = parse(process.env.LIVE_ORIGIN, { lat: 42.3554, lng: -71.0605 });
const DEST = parse(process.env.LIVE_DEST, { lat: 42.2529, lng: -71.0023 });

/** fetch wrapper that records each call's endpoint and HTTP status (token redacted). */
function recordingFetch(log: string[]): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const res = await fetch(input, init);
    const url = String(input).replace(/access_token=[^&]+/, 'access_token=…');
    const kind = url.includes('sar_type') ? 'along-route' : url.includes('proximity=') ? 'proximity' : 'other';
    log.push(`${res.status} ${kind} ${url.split('?')[0].replace('https://api.mapbox.com', '')}`);
    return res;
  }) as typeof fetch;
}

d('Mapbox live', () => {
  jest.setTimeout(60000);

  it('Directions returns legs with road names', async () => {
    const r = await createMapboxDirections(TOKEN)([ORIGIN, DEST]);
    console.log(
      `direct: ${(r.durationSec / 60).toFixed(1)} min, ${(r.distanceM / 1000).toFixed(1)} km, roads: ${r.legs[0].roadNames.slice(0, 6).join(' → ')}`,
    );
    expect(r.legs).toHaveLength(1);
    expect(r.geometry.length).toBeGreaterThan(10);
    expect(r.legs[0].roadNames.length).toBeGreaterThan(0);
  });

  it('category search finds stops for every category', async () => {
    const route = await createMapboxDirections(TOKEN)([ORIGIN, DEST]);
    const lines: string[] = [];
    let empty = 0;
    for (const c of STOP_CATEGORIES) {
      const log: string[] = [];
      const pois = await createSearchAlongRoute(TOKEN, recordingFetch(log))(c, route);
      if (pois.length === 0) empty++;
      lines.push(
        `${c} [${STOP_CATALOG[c].mapboxCategories.join(', ')}]: ${pois.length} hits` +
          `${pois.length ? ` e.g. ${pois.slice(0, 3).map((p) => p.name).join(', ')}` : ''}\n    ${log.join('\n    ')}`,
      );
    }
    console.log(lines.join('\n'));
    expect(empty).toBe(0);
  });

  it('destination suggest → retrieve works', async () => {
    const session = newSessionToken();
    const s = await suggestPlaces(TOKEN, 'Fenway Park', session, ORIGIN);
    console.log(`suggest: ${s.map((x) => `${x.name} (${x.subtitle})`).join(' | ')}`);
    expect(s.length).toBeGreaterThan(0);
    const place = await retrievePlace(TOKEN, s[0].id, session);
    console.log(`retrieve: ${place.name} @ ${place.location.lat},${place.location.lng}`);
    expect(Math.abs(place.location.lat - 42.35)).toBeLessThan(0.5);
  });

  it('static map URL returns an image', async () => {
    const route = await createMapboxDirections(TOKEN)([ORIGIN, DEST]);
    const url = staticMapUrl({
      token: TOKEN,
      route: route.geometry,
      origin: ORIGIN,
      destination: DEST,
      stops: [],
      width: 390,
      height: 292,
      accentHex: 'FF4A1C',
    });
    const res = await fetch(url);
    console.log(`static map: HTTP ${res.status} ${res.headers.get('content-type')} (URL ${url.length} chars)`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/image/);
  });

  it.each([30, 60])('planDelay pads a real route to %i min late', async (lateness) => {
    const departure = new Date();
    const directions = createMapboxDirections(TOKEN);
    const direct = await directions([ORIGIN, DEST]);
    // Event starts when a direct drive would arrive, so all lateness has to come from padding.
    const eventStart = new Date(departure.getTime() + direct.durationSec * 1000);
    const plan = await planDelay(
      { origin: ORIGIN, destination: DEST, departure, eventStart, latenessMin: lateness },
      { directions, searchAlongRoute: createSearchAlongRoute(TOKEN) },
    );
    console.log(
      `${lateness} min late → ${plan.status}, target ${plan.targetMin.toFixed(1)}, total ${plan.totalMin.toFixed(1)}, ` +
        `${plan.directionsCalls} Directions calls\n  ` +
        plan.stops
          .map((s) => `${s.poi.category}: ${s.poi.name} (${s.dwellMin} min, +${s.driveMinFromPrev.toFixed(1)} drive)`)
          .join('\n  '),
    );
    expect(plan.stops.length).toBeLessThanOrEqual(8);
    expect(['on_target', 'short']).toContain(plan.status);
    if (plan.status === 'on_target') expect(Math.abs(plan.totalMin - plan.targetMin)).toBeLessThanOrEqual(5);
  });
});
