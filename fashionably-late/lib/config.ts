import { createMapboxDirections } from './mapbox/directions';
import { createSearchAlongRoute } from './mapbox/search';
import type { PlanDeps } from './types';

/** Inlined at build time by Expo from .env. */
export const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '';

export const hasMapboxToken = () => MAPBOX_TOKEN.length > 0;

export function mapboxDeps(): PlanDeps {
  return {
    directions: createMapboxDirections(MAPBOX_TOKEN),
    searchAlongRoute: createSearchAlongRoute(MAPBOX_TOKEN),
  };
}
