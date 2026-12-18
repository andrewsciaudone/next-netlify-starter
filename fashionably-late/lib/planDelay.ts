/**
 * planDelay: the longest *plausible* route to an event you'd rather skip.
 *
 * Pure: no clock, no network. Every bit of I/O comes in through `deps`, so the
 * unit tests drive it with fakes. It only ever ADDS stops and picks between real
 * routes returned by the directions provider. It never changes speed, road rules
 * or anything else about how the user drives.
 */
import { haversineKm, overlapRatio, progressAlong } from './geo';
import { STOP_CATALOG, STOP_CATEGORIES, dwellMid } from './stopCatalog';
import type {
  LatLng,
  PlanDeps,
  PlanInput,
  PlanOptions,
  PlanResult,
  PlannedStop,
  Poi,
  Route,
  StopCategory,
} from './types';

export const DEFAULT_PLAN_OPTIONS: PlanOptions = {
  toleranceMin: 5,
  maxWaypoints: 8, // Google Maps deep links top out around here
  maxDirectionsCalls: 20,
  shortlistK: 3,
};

// Tuning knobs for the cheap pre-Directions estimate.
const ROAD_FACTOR = 1.3; // roads are not straight lines, sadly
const EST_SPEED_KMH = 40;
const MIN_PROGRESS = -0.35; // how far "behind" the origin an away-stop may be
const MAX_PROGRESS = 1.15; // how far past the destination a stop may be
const MIN_SEPARATION_KM = 0.2;
const OVERSHOOT_PENALTY = 1.25; // arriving too late is worse than slightly early
const PREFERRED_NAME_BONUS_MIN = 1;
const MAX_LEG_OVERLAP = 0.4;

interface Candidate {
  poi: Poi;
  progress: number;
}

interface WorkingStop extends Candidate {
  dwellMin: number;
}

export class PlanError extends Error {}

/** Lower is better. Overshooting the target costs a bit more than undershooting. */
export function planScore(totalMin: number, targetMin: number): number {
  const d = totalMin - targetMin;
  return d > 0 ? d * OVERSHOOT_PENALTY : Math.abs(d);
}

const minutesBetween = (a: Date, b: Date) => (b.getTime() - a.getTime()) / 60000;
const addMin = (d: Date, m: number) => new Date(d.getTime() + m * 60000);
const driveMin = (r: Route) => r.durationSec / 60;
const sumDwell = (stops: { dwellMin: number }[]) => stops.reduce((s, x) => s + x.dwellMin, 0);
const totalOf = (r: Route, stops: { dwellMin: number }[]) => driveMin(r) + sumDwell(stops);

/** Index where a candidate slots in, keeping stops ordered by progress along the trip. */
export function insertionIndex(stops: Candidate[], progress: number): number {
  const i = stops.findIndex((s) => s.progress > progress);
  return i === -1 ? stops.length : i;
}

/**
 * True when two consecutive legs retrace each other: the second leg runs back
 * over the first's geometry, or starts by reversing the first's last two roads.
 * This is the "never loop the exact same road twice in a row" rule.
 */
export function legsBacktrack(route: Route): boolean {
  for (let i = 0; i + 1 < route.legs.length; i++) {
    const a = route.legs[i];
    const b = route.legs[i + 1];
    if (overlapRatio(a.geometry, b.geometry) > MAX_LEG_OVERLAP) return true;
    const an = a.roadNames;
    const bn = b.roadNames;
    if (
      an.length >= 2 &&
      bn.length >= 2 &&
      an[an.length - 1] === bn[0] &&
      an[an.length - 2] === bn[1]
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Spread the remaining gap across stop dwell times, within each stop's range.
 * Whole minutes only. Nobody believes "I was at CVS for 13.4 minutes".
 */
export function fineTuneDwell<T extends WorkingStop>(stops: T[], driveMinutes: number, targetMin: number): T[] {
  const out = stops.map((s) => ({ ...s }));
  let gap = Math.round(targetMin - (driveMinutes + sumDwell(out)));
  for (const s of out) {
    if (gap === 0) break;
    const spec = STOP_CATALOG[s.poi.category];
    if (gap > 0) {
      const add = Math.min(gap, spec.dwellMax - s.dwellMin);
      s.dwellMin += add;
      gap -= add;
    } else {
      const sub = Math.min(-gap, s.dwellMin - spec.dwellMin);
      s.dwellMin -= sub;
      gap += sub;
    }
  }
  return out;
}

function coordsFor(input: PlanInput, stops: Candidate[]): LatLng[] {
  return [input.origin, ...stops.map((s) => s.poi.location), input.destination];
}

function buildResult(
  status: PlanResult['status'],
  input: PlanInput,
  targetMin: number,
  route: Route,
  stops: WorkingStop[],
  directionsCalls: number,
): PlanResult {
  const planned: PlannedStop[] = [];
  let clock = input.departure;
  stops.forEach((s, k) => {
    const legMin = route.legs[k] ? route.legs[k].durationSec / 60 : 0;
    const arriveAt = addMin(clock, legMin);
    const leaveAt = addMin(arriveAt, s.dwellMin);
    planned.push({ poi: s.poi, dwellMin: s.dwellMin, driveMinFromPrev: legMin, arriveAt, leaveAt });
    clock = leaveAt;
  });
  const finalLeg = route.legs[stops.length];
  const finalLegDriveMin = finalLeg ? finalLeg.durationSec / 60 : driveMin(route);
  const totalDriveMin = driveMin(route);
  const totalDwellMin = sumDwell(stops);
  const totalMin = totalDriveMin + totalDwellMin;
  const arrival = addMin(input.departure, totalMin);
  return {
    status,
    targetMin,
    route,
    stops: planned,
    finalLegDriveMin,
    totalDriveMin,
    totalDwellMin,
    totalMin,
    arrival,
    minutesLate: Math.round(minutesBetween(input.eventStart, arrival)),
    directionsCalls,
  };
}

export async function planDelay(
  input: PlanInput,
  deps: PlanDeps,
  options: Partial<PlanOptions> = {},
): Promise<PlanResult> {
  const opts = { ...DEFAULT_PLAN_OPTIONS, ...options };
  const tol = opts.toleranceMin;
  const targetMin = minutesBetween(input.departure, addMin(input.eventStart, input.latenessMin));

  let calls = 0;
  const directions = async (stops: Candidate[]) => {
    calls++;
    return deps.directions(coordsFor(input, stops));
  };

  // 1–2. Direct route. If that's already late enough, the universe has done our work.
  const direct = await directions([]);
  const directTotal = driveMin(direct);
  if (targetMin <= 0 || directTotal > targetMin + tol) {
    return buildResult('already_late', input, targetMin, direct, [], calls);
  }
  if (directTotal >= targetMin - tol) {
    return buildResult('on_target', input, targetMin, direct, [], calls);
  }

  // 3. Candidate stops near the corridor, deduped and sorted for determinism.
  const searches = await Promise.allSettled(
    STOP_CATEGORIES.map((c) => deps.searchAlongRoute(c, direct)),
  );
  const seen = new Set<string>();
  const candidates: Candidate[] = [];
  for (const s of searches) {
    if (s.status !== 'fulfilled') continue;
    for (const poi of s.value) {
      if (seen.has(poi.id)) continue;
      seen.add(poi.id);
      const progress = progressAlong(input.origin, input.destination, poi.location);
      if (progress < MIN_PROGRESS || progress > MAX_PROGRESS) continue;
      if (haversineKm(poi.location, input.origin) < MIN_SEPARATION_KM) continue;
      if (haversineKm(poi.location, input.destination) < MIN_SEPARATION_KM) continue;
      candidates.push({ poi, progress });
    }
  }
  candidates.sort((a, b) => (a.poi.id < b.poi.id ? -1 : a.poi.id > b.poi.id ? 1 : 0));

  // 4. Greedy padding.
  let stops: WorkingStop[] = [];
  let route = direct;
  const rejected = new Set<string>();

  const usedCount = (c: StopCategory) => stops.filter((s) => s.poi.category === c).length;

  const isAllowed = (c: Candidate, idx: number) => {
    if (rejected.has(c.poi.id)) return false;
    if (stops.some((s) => s.poi.id === c.poi.id)) return false;
    if (stops.some((s) => haversineKm(s.poi.location, c.poi.location) < MIN_SEPARATION_KM)) return false;
    const cat = c.poi.category;
    if (usedCount(cat) >= STOP_CATALOG[cat].maxUses) return false;
    // Same category twice in a row reads as a cry for help.
    if (stops[idx - 1]?.poi.category === cat || stops[idx]?.poi.category === cat) return false;
    // Away-then-toward: one stop behind the origin, one past the destination, max.
    if (c.progress < 0 && stops.some((s) => s.progress < 0)) return false;
    if (c.progress > 1 && stops.some((s) => s.progress > 1)) return false;
    return true;
  };

  const estimateAdded = (c: Candidate, idx: number) => {
    const a = idx === 0 ? input.origin : stops[idx - 1].poi.location;
    const b = idx === stops.length ? input.destination : stops[idx].poi.location;
    const detourKm =
      (haversineKm(a, c.poi.location) + haversineKm(c.poi.location, b) - haversineKm(a, b)) * ROAD_FACTOR;
    return (detourKm / EST_SPEED_KMH) * 60 + dwellMid(c.poi.category);
  };

  while (
    Math.abs(totalOf(route, stops) - targetMin) > tol &&
    stops.length < opts.maxWaypoints &&
    calls < opts.maxDirectionsCalls
  ) {
    const current = totalOf(route, stops);
    const shortlist = candidates
      .map((c) => {
        const idx = insertionIndex(stops, c.progress);
        if (!isAllowed(c, idx)) return null;
        const bonus = STOP_CATALOG[c.poi.category].preferredNames?.test(c.poi.name)
          ? PREFERRED_NAME_BONUS_MIN
          : 0;
        return { c, idx, score: planScore(current + estimateAdded(c, idx), targetMin) - bonus };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.score - b.score)
      .slice(0, opts.shortlistK);

    if (shortlist.length === 0) break;

    let best: { stops: WorkingStop[]; route: Route; score: number } | null = null;
    for (const { c, idx } of shortlist) {
      if (calls >= opts.maxDirectionsCalls) break;
      const next: WorkingStop[] = [...stops];
      next.splice(idx, 0, { ...c, dwellMin: dwellMid(c.poi.category) });
      let r: Route;
      try {
        r = await directions(next);
      } catch {
        rejected.add(c.poi.id);
        continue;
      }
      if (legsBacktrack(r)) {
        rejected.add(c.poi.id);
        continue;
      }
      const score = planScore(totalOf(r, next), targetMin);
      if (!best || score < best.score) best = { stops: next, route: r, score };
    }

    const currentScore = planScore(current, targetMin);
    if (!best || best.score >= currentScore - 0.01) {
      // Nothing in this shortlist helps. Rule them out and try the next batch.
      shortlist.forEach(({ c }) => rejected.add(c.poi.id));
      continue;
    }
    stops = best.stops;
    route = best.route;
  }

  // 5. Fine-tune dwell times. Free, no API calls.
  stops = fineTuneDwell(stops, driveMin(route), targetMin);

  // Still overshooting? Try dropping one stop (budget permitting).
  if (totalOf(route, stops) > targetMin + tol && stops.length > 0) {
    const base = stops;
    let bestScore = planScore(totalOf(route, stops), targetMin);
    for (let i = 0; i < base.length && calls < opts.maxDirectionsCalls; i++) {
      const fewer = base.filter((_, j) => j !== i).map((s) => ({ ...s, dwellMin: dwellMid(s.poi.category) }));
      let r: Route;
      try {
        r = await directions(fewer);
      } catch {
        continue;
      }
      if (legsBacktrack(r)) continue;
      const tuned = fineTuneDwell(fewer, driveMin(r), targetMin);
      const score = planScore(totalOf(r, tuned), targetMin);
      if (score < bestScore) {
        bestScore = score;
        stops = tuned;
        route = r;
      }
    }
  }

  const diff = totalOf(route, stops) - targetMin;
  const status = Math.abs(diff) <= tol ? 'on_target' : diff < 0 ? 'short' : 'over';
  return buildResult(status, input, targetMin, route, stops, calls);
}
