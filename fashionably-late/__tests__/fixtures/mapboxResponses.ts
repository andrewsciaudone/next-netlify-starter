// Trimmed real-shaped Mapbox responses for parser tests.
import type { MbDirectionsResponse } from '../../lib/mapbox/directions';
import type { MbFeatureCollection } from '../../lib/mapbox/search';

export const DIRECTIONS_TWO_LEGS: MbDirectionsResponse = {
  code: 'Ok',
  routes: [
    {
      duration: 1260.4,
      distance: 18950.2,
      geometry: {
        coordinates: [
          [-71.06, 42.36],
          [-71.05, 42.33],
          [-71.04, 42.33],
          [-71.06, 42.2],
        ],
      },
      legs: [
        {
          duration: 480.1,
          distance: 6100,
          steps: [
            { name: 'Congress Street', geometry: { coordinates: [[-71.06, 42.36], [-71.055, 42.35]] } },
            { name: 'Congress Street', geometry: { coordinates: [[-71.055, 42.35], [-71.05, 42.33]] } },
            { name: 'I-93 South', geometry: { coordinates: [[-71.05, 42.33], [-71.04, 42.33]] } },
            { name: '', geometry: { coordinates: [[-71.04, 42.33]] } },
          ],
        },
        {
          duration: 780.3,
          distance: 12850.2,
          steps: [
            { name: 'I-93 South', geometry: { coordinates: [[-71.04, 42.33], [-71.05, 42.25]] } },
            { name: 'Granite Avenue', geometry: { coordinates: [[-71.05, 42.25], [-71.06, 42.2]] } },
          ],
        },
      ],
    },
  ],
};

export const DIRECTIONS_NO_ROUTE: MbDirectionsResponse = {
  code: 'NoRoute',
  message: 'No route found',
  routes: [],
};

export const CATEGORY_GAS: MbFeatureCollection = {
  features: [
    {
      geometry: { coordinates: [-71.04, 42.33] },
      properties: {
        mapbox_id: 'dXJuOm1ieHBvaTo0',
        name: 'Shell',
        full_address: '1 Gas Way, Boston, MA',
        coordinates: { latitude: 42.33, longitude: -71.04 },
      },
    },
    {
      geometry: { coordinates: [-71.09, 42.25] },
      properties: { mapbox_id: 'dXJuOm1ieHBvaTo1', name: 'Mobil', place_formatted: 'Milton, MA' },
    },
    { properties: { mapbox_id: 'no-geometry', name: 'Ghost Station' } },
  ],
};
