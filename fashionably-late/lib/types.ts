export type LatLng = { lat: number; lng: number };

export type StopCategory = 'gas' | 'gift' | 'carwash' | 'coffee' | 'scenic';

export interface Poi {
  id: string;
  name: string;
  location: LatLng;
  category: StopCategory;
  address?: string;
}

export interface Leg {
  durationSec: number;
  distanceM: number;
  /** Full leg geometry, in travel order. */
  geometry: LatLng[];
  /** Road names in travel order (consecutive duplicates removed, blanks dropped). */
  roadNames: string[];
}

export interface Route {
  durationSec: number;
  distanceM: number;
  geometry: LatLng[];
  legs: Leg[];
}

/** Returns a driving route through `coords` in order (origin, ...waypoints, destination). */
export type DirectionsFn = (coords: LatLng[]) => Promise<Route>;

/** Returns POIs of `category` that sit near `route`. */
export type SearchAlongRouteFn = (category: StopCategory, route: Route) => Promise<Poi[]>;

export interface PlanInput {
  origin: LatLng;
  destination: LatLng;
  eventStart: Date;
  departure: Date;
  latenessMin: number;
}

export interface PlanDeps {
  directions: DirectionsFn;
  searchAlongRoute: SearchAlongRouteFn;
}

export interface PlanOptions {
  toleranceMin: number;
  maxWaypoints: number;
  maxDirectionsCalls: number;
  shortlistK: number;
}

export interface PlannedStop {
  poi: Poi;
  dwellMin: number;
  /** Drive minutes from the previous point (origin or previous stop). */
  driveMinFromPrev: number;
  arriveAt: Date;
  leaveAt: Date;
}

export type PlanStatus =
  /** Within tolerance of the target. */
  | 'on_target'
  /** Ran out of plausible stops (or API budget) before reaching the target. */
  | 'short'
  /** Couldn't get back under target + tolerance. Rare. */
  | 'over'
  /** The direct route already lands after the target. No padding needed. */
  | 'already_late';

export interface PlanResult {
  status: PlanStatus;
  targetMin: number;
  route: Route;
  stops: PlannedStop[];
  /** Drive time for the final leg into the destination. */
  finalLegDriveMin: number;
  totalDriveMin: number;
  totalDwellMin: number;
  totalMin: number;
  arrival: Date;
  /** Minutes after event start. Negative = early (how embarrassing). */
  minutesLate: number;
  directionsCalls: number;
}
