import { appleMapsUrl, googleMapsUrl, nextAppleLeg } from '../lib/deeplink';
import { buildExcuses, excusesAsSchedule, roadToBlame } from '../lib/excuses';
import { planDelay } from '../lib/planDelay';
import { DESTINATION, ORIGIN, fakeLeg, makeFakeDirections, makeFakeSearch } from './fixtures/fakeMapbox';

const DEPART = new Date('2026-11-26T15:00:00Z');

async function samplePlan() {
  return planDelay(
    {
      origin: ORIGIN,
      destination: DESTINATION,
      departure: DEPART,
      eventStart: new Date(DEPART.getTime() + 30 * 60000),
      latenessMin: 60,
    },
    { directions: makeFakeDirections(), searchAlongRoute: makeFakeSearch() },
  );
}

describe('excuses', () => {
  it('blames highways first', () => {
    expect(roadToBlame(fakeLeg(ORIGIN, DESTINATION, ['Main St', 'I-93 South', 'Elm St']))).toBe('I-93 South');
    expect(roadToBlame(undefined)).toBe('the highway');
  });

  it('builds a departure text, one per stop, and an arrival text, all filled in', async () => {
    const plan = await samplePlan();
    const ex = buildExcuses(plan, 'Thanksgiving');
    expect(ex[0].id).toBe('depart');
    expect(ex[0].sendAt).toBeNull();
    expect(ex[ex.length - 1].id).toBe('arrive');
    expect(ex.filter((e) => e.id.startsWith('stop-'))).toHaveLength(plan.stops.length);
    for (const e of ex) expect(e.text).not.toMatch(/\{\w+\}/);
    // Timed texts are in chronological order.
    const times = ex.filter((e) => e.sendAt).map((e) => e.sendAt!.getTime());
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it('seed changes the wording but not the structure', async () => {
    const plan = await samplePlan();
    const a = buildExcuses(plan, 'X', 0);
    const b = buildExcuses(plan, 'X', 1);
    expect(b.map((e) => e.id)).toEqual(a.map((e) => e.id));
    expect(b.map((e) => e.text)).not.toEqual(a.map((e) => e.text));
    expect(excusesAsSchedule(a).split('\n')).toHaveLength(a.length);
  });
});

describe('deep links', () => {
  it('Google Maps link carries origin, destination and ordered waypoints', () => {
    const url = new URL(googleMapsUrl(ORIGIN, DESTINATION, [{ lat: 42.3, lng: -71.1 }, { lat: 42.25, lng: -71.0 }]));
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/');
    expect(url.searchParams.get('api')).toBe('1');
    expect(url.searchParams.get('travelmode')).toBe('driving');
    expect(url.searchParams.get('waypoints')).toBe('42.300000,-71.100000|42.250000,-71.000000');
  });

  it('Apple Maps link targets the next unfinished stop, then the destination', async () => {
    const plan = await samplePlan();
    expect(plan.stops.length).toBeGreaterThan(0);
    const first = nextAppleLeg(plan, DESTINATION, 'Grandma', DEPART);
    expect(first.name).toBe(plan.stops[0].poi.name);
    const after = nextAppleLeg(plan, DESTINATION, 'Grandma', new Date(plan.arrival.getTime() + 1));
    expect(after.name).toBe('Grandma');
    expect(appleMapsUrl(DESTINATION)).toContain('daddr=42.200000%2C-71.060000');
  });
});
