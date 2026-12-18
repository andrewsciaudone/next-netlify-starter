import type { Preset } from '../content/copy';
import type { LatLng, PlanResult } from './types';

/** The current plan, handed from Home → Route → Recap. In memory only; history keeps a summary. */
export interface ActivePlan {
  id: string;
  plan: PlanResult;
  origin: LatLng;
  destination: LatLng;
  destinationName: string;
  preset: Preset;
  eventName: string;
}

let active: ActivePlan | null = null;

export const setActivePlan = (p: ActivePlan) => {
  active = p;
};
export const getActivePlan = () => active;
