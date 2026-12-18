import { fineTuneDwell, insertionIndex, legsBacktrack, planDelay, planScore } from '../lib/planDelay';
import { STOP_CATALOG } from '../lib/stopCatalog';
import type { LatLng, PlanInput, Poi } from '../lib/types';
import {
  CORRIDOR_POIS,
  DESTINATION,
  ORIGIN,
  directMinutes,
  fakeLeg,
  fakeRoute,
  makeFakeDirections,
  makeFakeSearch,
} from './fixtures/fakeMapbox';

const DEPART = new Date('2026-11-26T15:00:00Z');
const min = (m: number) => m * 60000;

/** Event starts `eventInMin` after departure; arrive `latenessMin` after that. */
function input(eventInMin: number, latenessMin: number): PlanInput {
  return {
    origin: ORIGIN,
    destination: DESTINATION,
    departure: DEPART,
    eventStart: new Date(DEPART.getTime() + min(eventInMin)),
    latenessMin,
  };
}

const sameLoc = (a: LatLng, b: LatLng) => a.lat === b.lat && a.lng === b.lng;

describe('planDelay: no padding needed', () => {
  it('returns the direct route when it already meets the target', async () => {
    const d = directMinutes(); // ~30.8 min
    const directions = makeFakeDirections();
    const plan = await planDelay(input(Math.round(d) - 10, 10), { directions, searchAlongRoute: makeFakeSearch() });
    expect(plan.status).toBe('on_target');
    expect(plan.stops).toHaveLength(0);
    expect(directions.calls).toHaveLength(1);
  });

  it('is already_late when the target time has passed', async () => {
    const plan = await planDelay(input(-60, 10), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(),
    });
    expect(plan.status).toBe('already_late');
    expect(plan.stops).toHaveLength(0);
  });

  it('is already_late when even the direct route overshoots', async () => {
    const plan = await planDelay(input(5, 10), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(),
    });
    expect(plan.status).toBe('already_late');
    expect(plan.minutesLate).toBeGreaterThan(10);
  });
});

describe('planDelay: padding', () => {
  it.each([10, 30, 60, 90])('lands within ±5 min for %i min late', async (lateness) => {
    const plan = await planDelay(input(30, lateness), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(),
    });
    expect(plan.status).toBe('on_target');
    expect(Math.abs(plan.totalMin - plan.targetMin)).toBeLessThanOrEqual(5);
    expect(Math.abs(plan.minutesLate - lateness)).toBeLessThanOrEqual(5);
  });

  it('never exceeds 8 waypoints, and reports short when the target is absurd', async () => {
    const plan = await planDelay(input(30, 600), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(),
    });
    expect(plan.stops.length).toBeLessThanOrEqual(8);
    expect(plan.status).toBe('short');
  });

  it('respects maxWaypoints option', async () => {
    const plan = await planDelay(
      input(30, 120),
      { directions: makeFakeDirections(), searchAlongRoute: makeFakeSearch() },
      { maxWaypoints: 2 },
    );
    expect(plan.stops.length).toBeLessThanOrEqual(2);
  });

  it('never repeats a category back-to-back and respects per-category caps', async () => {
    for (const lateness of [30, 60, 90, 150]) {
      const plan = await planDelay(input(30, lateness), {
        directions: makeFakeDirections(),
        searchAlongRoute: makeFakeSearch(),
      });
      const cats = plan.stops.map((s) => s.poi.category);
      for (let i = 1; i < cats.length; i++) expect(cats[i]).not.toBe(cats[i - 1]);
      for (const c of new Set(cats)) {
        expect(cats.filter((x) => x === c).length).toBeLessThanOrEqual(STOP_CATALOG[c].maxUses);
      }
    }
  });

  it('allows at most one "away" stop behind the origin', async () => {
    const extraAway: Poi[] = [
      ...CORRIDOR_POIS,
      { id: 'coffee-away', category: 'coffee', name: 'Starbucks', location: { lat: 42.38, lng: -71.1 } },
    ];
    const plan = await planDelay(input(30, 150), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(extraAway),
    });
    const behind = plan.stops.filter((s) => s.poi.location.lat > ORIGIN.lat);
    expect(behind.length).toBeLessThanOrEqual(1);
  });

  it('rejects candidates whose route retraces the previous leg', async () => {
    const trap = CORRIDOR_POIS.find((p) => p.id === 'wash-1')!;
    // Pretend any route through wash-1 doubles back on itself.
    const directions = makeFakeDirections((coords) => {
      const i = coords.findIndex((c) => sameLoc(c, trap.location));
      if (i <= 0) return undefined;
      const r = fakeRoute(coords);
      const into = r.legs[i - 1];
      r.legs[i] = { ...r.legs[i], geometry: [...into.geometry].reverse() };
      return r;
    });
    const plan = await planDelay(input(30, 60), { directions, searchAlongRoute: makeFakeSearch() });
    expect(plan.stops.map((s) => s.poi.id)).not.toContain('wash-1');
    expect(directions.calls.some((c) => c.some((p) => sameLoc(p, trap.location)))).toBe(true); // it was tried
  });

  it('reports short when it runs out of plausible stops', async () => {
    const onlyOne = CORRIDOR_POIS.filter((p) => p.id === 'gas-1');
    const plan = await planDelay(input(30, 60), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(onlyOne),
    });
    expect(plan.status).toBe('short');
    expect(plan.stops.map((s) => s.poi.id)).toEqual(['gas-1']);
  });

  it('stays within the Directions call budget', async () => {
    const directions = makeFakeDirections();
    const plan = await planDelay(
      input(30, 150),
      { directions, searchAlongRoute: makeFakeSearch() },
      { maxDirectionsCalls: 5 },
    );
    expect(directions.calls.length).toBeLessThanOrEqual(5);
    expect(plan.directionsCalls).toBe(directions.calls.length);
  });

  it('survives a failing search category and a failing Directions call', async () => {
    let failed = false;
    const directions = makeFakeDirections((coords) => {
      if (coords.length === 3 && !failed) {
        failed = true;
        throw new Error('rate limited');
      }
      return undefined;
    });
    const plan = await planDelay(input(30, 30), {
      directions,
      searchAlongRoute: makeFakeSearch(CORRIDOR_POIS, ['gift', 'carwash']),
    });
    expect(plan.stops.every((s) => s.poi.category !== 'gift' && s.poi.category !== 'carwash')).toBe(true);
    expect(plan.status).toBe('on_target');
  });

  it('is deterministic regardless of search result order', async () => {
    const a = await planDelay(input(30, 60), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch(CORRIDOR_POIS),
    });
    const b = await planDelay(input(30, 60), {
      directions: makeFakeDirections(),
      searchAlongRoute: makeFakeSearch([...CORRIDOR_POIS].reverse()),
    });
    expect(b.stops.map((s) => s.poi.id)).toEqual(a.stops.map((s) => s.poi.id));
    expect(b.stops.map((s) => s.dwellMin)).toEqual(a.stops.map((s) => s.dwellMin));
  });

  it('builds a consistent timeline and always starts at origin / ends at destination', async () => {
    const directions = makeFakeDirections();
    const plan = await planDelay(input(30, 60), { directions, searchAlongRoute: makeFakeSearch() });
    let clock = DEPART.getTime();
    plan.stops.forEach((s) => {
      expect(s.arriveAt.getTime()).toBeCloseTo(clock + min(s.driveMinFromPrev), -1);
      expect(s.leaveAt.getTime() - s.arriveAt.getTime()).toBe(min(s.dwellMin));
      const spec = STOP_CATALOG[s.poi.category];
      expect(s.dwellMin).toBeGreaterThanOrEqual(spec.dwellMin);
      expect(s.dwellMin).toBeLessThanOrEqual(spec.dwellMax);
      clock = s.leaveAt.getTime();
    });
    expect(plan.arrival.getTime()).toBeCloseTo(clock + min(plan.finalLegDriveMin), -1);
    expect(plan.arrival.getTime()).toBeCloseTo(DEPART.getTime() + min(plan.totalMin), -1);
    for (const c of directions.calls) {
      expect(c[0]).toEqual(ORIGIN);
      expect(c[c.length - 1]).toEqual(DESTINATION);
    }
    // Only ever adds time: padded drive is never shorter than the direct drive.
    expect(plan.totalDriveMin).toBeGreaterThanOrEqual(directMinutes() - 1e-9);
  });
});

describe('helpers', () => {
  it('planScore penalises overshoot more than undershoot', () => {
    expect(planScore(65, 60)).toBeGreaterThan(planScore(55, 60));
    expect(planScore(60, 60)).toBe(0);
  });

  it('insertionIndex keeps stops ordered by progress', () => {
    const stops = [{ progress: 0.2 }, { progress: 0.6 }] as any;
    expect(insertionIndex(stops, -0.1)).toBe(0);
    expect(insertionIndex(stops, 0.4)).toBe(1);
    expect(insertionIndex(stops, 0.9)).toBe(2);
  });

  it('fineTuneDwell spreads the gap within dwell ranges', () => {
    const gas = CORRIDOR_POIS.find((p) => p.category === 'gas')!;
    const coffee = CORRIDOR_POIS.find((p) => p.category === 'coffee')!;
    const stops = [
      { poi: gas, progress: 0.2, dwellMin: 8 },
      { poi: coffee, progress: 0.5, dwellMin: 8 },
    ];
    // drive 40 + dwell 16 = 56; target 60 → +4
    const up = fineTuneDwell(stops, 40, 60);
    expect(up.map((s) => s.dwellMin)).toEqual([10, 10]);
    // target 50 → -6: gas 8→5 (-3), coffee 8→6 (-2), 1 min left unresolved
    const down = fineTuneDwell(stops, 40, 50);
    expect(down.map((s) => s.dwellMin)).toEqual([5, 6]);
    expect(stops[0].dwellMin).toBe(8); // input untouched
  });

  it('legsBacktrack catches reversed road sequences', () => {
    const a = { lat: 42.3, lng: -71.0 };
    const b = { lat: 42.32, lng: -71.05 };
    const c = { lat: 42.25, lng: -71.1 };
    const ok = { ...fakeRoute([a, b, c]) };
    expect(legsBacktrack(ok)).toBe(false);
    const sneaky = {
      ...ok,
      legs: [fakeLeg(a, b, ['Main St', 'Elm St']), fakeLeg(b, c, ['Elm St', 'Main St', 'Oak Ave'])],
    };
    expect(legsBacktrack(sneaky)).toBe(true);
  });
});
