import type { StopCategory } from './types';

export interface StopSpec {
  category: StopCategory;
  /** Mapbox Search Box canonical category ids to query. */
  mapboxCategories: string[];
  /** Dwell range in minutes. planDelay starts at the midpoint and fine-tunes within it. */
  dwellMin: number;
  dwellMax: number;
  /** Max times this category may appear in one plan. */
  maxUses: number;
  /** Names that read as extra-plausible ("I stopped at Target") get a small bonus. */
  preferredNames?: RegExp;
}

export const STOP_CATALOG: Record<StopCategory, StopSpec> = {
  gas: {
    category: 'gas',
    mapboxCategories: ['gas_station'],
    dwellMin: 5,
    dwellMax: 10,
    maxUses: 1,
  },
  gift: {
    category: 'gift',
    mapboxCategories: ['pharmacy', 'department_store'],
    dwellMin: 12,
    dwellMax: 20,
    maxUses: 2,
    preferredNames: /target|cvs|walgreens|rite aid/i,
  },
  carwash: {
    category: 'carwash',
    mapboxCategories: ['car_wash'],
    dwellMin: 8,
    dwellMax: 12,
    maxUses: 1,
  },
  coffee: {
    category: 'coffee',
    mapboxCategories: ['coffee'],
    dwellMin: 6,
    dwellMax: 10,
    maxUses: 2,
    preferredNames: /dunkin|starbucks/i,
  },
  scenic: {
    category: 'scenic',
    mapboxCategories: ['park'],
    dwellMin: 2,
    dwellMax: 5,
    maxUses: 2,
  },
};

export const STOP_CATEGORIES = Object.keys(STOP_CATALOG) as StopCategory[];

export const dwellMid = (c: StopCategory) =>
  Math.round((STOP_CATALOG[c].dwellMin + STOP_CATALOG[c].dwellMax) / 2);
