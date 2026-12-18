import {
  EXCUSES_ARRIVAL,
  EXCUSES_BY_STOP,
  EXCUSES_DEPARTURE,
  EXCUSES_ROAD,
} from '../content/copy';
import { formatClock } from './time';
import type { Leg, PlanResult } from './types';

export interface Excuse {
  id: string;
  /** When it would make sense to have arrived at this text. Null = send before leaving. */
  sendAt: Date | null;
  text: string;
}

/** Pick the road most worth complaining about: highways first, then the leg's middle road. */
export function roadToBlame(leg?: Leg): string {
  if (!leg || leg.roadNames.length === 0) return 'the highway';
  const highway = leg.roadNames.find((n) => /^(I-|I |US|Route|Rte|RT|SR|Hwy|Highway|\d)/i.test(n));
  return highway ?? leg.roadNames[Math.floor(leg.roadNames.length / 2)];
}

function fill(template: string, tokens: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => tokens[k] ?? '');
}

const pick = <T,>(arr: T[], i: number) => arr[((i % arr.length) + arr.length) % arr.length];

/**
 * Turn a plan into a short list of texts, each tied to a point in the route.
 * `seed` rotates which template variant is used, so "shuffle" is cheap and deterministic.
 */
export function buildExcuses(plan: PlanResult, eventName: string, seed = 0): Excuse[] {
  const eta = formatClock(plan.arrival);
  const out: Excuse[] = [];
  const base = { eta, event: eventName };

  out.push({
    id: 'depart',
    sendAt: null,
    text: fill(pick(EXCUSES_DEPARTURE, seed), { ...base, road: roadToBlame(plan.route.legs[0]), min: '' }),
  });

  let roadExcuses = 0;
  plan.stops.forEach((s, i) => {
    const leg = plan.route.legs[i];
    // A long drive into this stop earns a traffic complaint halfway through.
    if (leg && leg.durationSec / 60 > 15 && roadExcuses < 2) {
      const mid = new Date(s.arriveAt.getTime() - (leg.durationSec / 2) * 1000);
      out.push({
        id: `road-${i}`,
        sendAt: mid,
        text: fill(pick(EXCUSES_ROAD, seed + i), {
          ...base,
          road: roadToBlame(leg),
          min: String(Math.round((plan.arrival.getTime() - mid.getTime()) / 60000)),
        }),
      });
      roadExcuses++;
    }
    out.push({
      id: `stop-${i}`,
      sendAt: s.arriveAt,
      text: fill(pick(EXCUSES_BY_STOP[s.poi.category], seed + i), {
        ...base,
        stop: s.poi.name,
        road: roadToBlame(leg),
        min: String(Math.round((plan.arrival.getTime() - s.arriveAt.getTime()) / 60000)),
      }),
    });
  });

  const finalLeg = plan.route.legs[plan.stops.length];
  out.push({
    id: 'arrive',
    sendAt: new Date(plan.arrival.getTime() - 5 * 60000),
    text: fill(pick(EXCUSES_ARRIVAL, seed), { ...base, road: roadToBlame(finalLeg), min: '5' }),
  });

  return out;
}

/** One block of text a passenger can work through. */
export function excusesAsSchedule(excuses: Excuse[]): string {
  return excuses
    .map((e) => `${e.sendAt ? formatClock(e.sendAt) : 'Before leaving'}: ${e.text}`)
    .join('\n');
}
