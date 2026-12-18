# Fashionably Late

> Always on the way. Never quite there.

A joke GPS planner for family functions you'd rather not attend. Tell it where you're
(reluctantly) going, when it starts and how late you'd like to be. It plans the longest
*plausible* route, padded with gas, a last-minute gift, a car wash, coffee and a "scenic"
detour, so you arrive late while always looking like you were on the way. It also writes
your excuse texts.

It never builds turn-by-turn navigation. It hands the route to Google Maps (or Apple Maps)
and gets out of the way. It only adds stops and longer legal routes. It never suggests
speeding, illegal turns or anything unsafe.

## Stack

- Expo SDK 58 (React Native 0.88) + TypeScript + Expo Router
- Mapbox Directions API (`driving-traffic`) and Search Box API (suggest/retrieve for the
  destination, category search along the route for stops)
- Mapbox Static Images API for the route map (no native map SDK, so it runs in Expo Go)
- AsyncStorage for preferences and history. No backend.
- Jest (`jest-expo`) for unit tests

## Setup

Requires Node 20+ and npm.

```bash
cd fashionably-late
npm install
cp .env.example .env
# edit .env and paste your Mapbox public token
```

### Environment variables

| Variable | Required | What |
| --- | --- | --- |
| `EXPO_PUBLIC_MAPBOX_TOKEN` | yes | Mapbox **public** token (`pk.…`) with default public scopes. Used for Directions, Search Box and Static Images. |

Get a token at <https://account.mapbox.com/access-tokens/>. `EXPO_PUBLIC_*` variables are
inlined into the app bundle, so use a public token and, ideally, restrict it to your app's
bundle id / package name in the Mapbox dashboard. Restart `npx expo start` after
changing `.env`.

## Run on a device

```bash
npx expo start
```

- **Expo Go (quickest):** install Expo Go on your phone, then scan the QR code (iOS
  Camera app, or the Expo Go app on Android). Phone and computer need to be on the same
  network. If they aren't, use `npx expo start --tunnel`.
- **Simulator/emulator:** press `i` (iOS Simulator, macOS only) or `a` (Android emulator).
- **Development build** (only needed if you later add native modules outside Expo Go,
  for example an interactive Mapbox map): `npx expo run:ios` / `npx expo run:android`, or
  `npx eas-cli@latest build --profile development`.

Location permission is requested on launch to use your current position as the start.
If you decline, you can search for a starting point instead.

## Scripts

```bash
npm test            # unit tests (planDelay, Mapbox parsers, excuses, deep links)
npm run test:live   # real Mapbox smoke test (see below; needs a token)
npm run typecheck   # tsc --noEmit
npm start           # expo start
```

## Live Mapbox test

`npm test` runs entirely offline against fake responses. To check the real APIs
(Directions, category search for every stop type, destination autocomplete, Static
Images, and two full `planDelay` runs), with your token in `.env` or the shell:

```bash
MAPBOX_LIVE=1 EXPO_PUBLIC_MAPBOX_TOKEN=pk.… npm run test:live
# optional: LIVE_ORIGIN="lat,lng" LIVE_DEST="lat,lng" (default: downtown Boston → Quincy)
```

It prints per-category hit counts, whether search-along-route or the proximity fallback
answered, and the stops it picked. It uses `jest.live.config.js` (plain Node `fetch`).
`npm run test:live` doesn't load `.env` by itself, so export the variable or prefix it as above.

## Project layout

```
app/                  Expo Router screens
  _layout.tsx         stack + theme
  index.tsx           Home: destination, from, preset, event time, lateness, departure
  route.tsx           Map, stats, stops, excuse texts, "Start driving"
  recap.tsx           9:16 recap card → PNG (1080×1920) → share sheet
  history.tsx         Past escapes (AsyncStorage)
components/           UI pieces (PlaceSearch, LatenessSlider, StopList, ExcuseList, RecapCard…)
lib/
  planDelay.ts        ★ the route-padding algorithm (pure, unit-tested)
  stopCatalog.ts      stop categories, Mapbox category ids, dwell ranges, caps
  geo.ts              haversine, progress along trip, leg overlap, polyline encoding
  mapbox/             Directions, Search Box and Static Images clients + parsers
  excuses.ts          builds timed excuse texts from a plan
  deeplink.ts         Google Maps (multi-stop) / Apple Maps (next stop) links
  storage.ts          AsyncStorage prefs + history
content/copy.ts       ALL jokes, narrator lines, excuse templates, presets. Edit tone here.
theme/tokens.ts       colors (one accent), type scale, spacing
__tests__/            Jest tests + fake Mapbox fixtures
```

## How the route is padded

`lib/planDelay.ts`. All I/O is passed in (`directions`, `searchAlongRoute`), so it's
pure and tested against fakes.

1. `target = (eventStart + lateness) − departure`.
2. Get the direct route. If it already lands within ±5 min of the target (or later),
   return it (`on_target` / `already_late`).
3. Search each stop category along the direct route. Drop candidates far behind the origin
   (more than 35% of the trip) or past the destination (more than 15%).
4. Repeat until within ±5 min, 8 stops (the Google Maps link limit) or 20 Directions calls:
   - For each allowed candidate (rules: no category twice in a row, per-category caps, at
     most one "away" stop behind the origin), insert it in order of progress along the
     trip. Estimate the added time with straight-line detour × 1.3 at 40 km/h, plus the
     middle of its dwell range.
   - Query Directions for the top 3. Reject any route where a leg retraces the previous
     one (>40% geometry overlap, or the same two roads reversed).
   - Keep the best if it gets closer to the target. Otherwise rule that batch out.
5. Fine-tune dwell times within their ranges to close the last few minutes (no API
   calls). If still over, try dropping one stop.
6. Return stops with arrive/leave times, totals, arrival time and minutes late. Status
   is `on_target`, `short` (ran out of plausible errands), `over` or `already_late`.

Dwell ranges and caps live in `lib/stopCatalog.ts`. Tuning constants are at the top of
`planDelay.ts`.

## Navigation hand-off

- **Google Maps:** one universal link with all waypoints
  (`https://www.google.com/maps/dir/?api=1&…&waypoints=…`). Opens the app if installed,
  otherwise the browser. Note: Google documents fewer waypoints for *mobile browsers*
  than for the app, so installing Google Maps gives the best result.
- **Apple Maps (iOS):** Apple's URL scheme takes a single destination, so the button
  opens the *next* unfinished stop. Come back after each one for the next.

## Safety

- The app only adds stops and longer legal routes. Speeds and road choice come from
  Mapbox's normal driving profile.
- Excuse texts are copy/share only, with a note to send them before driving or have a
  passenger send them. There are no notifications, timers or prompts during the drive. The
  recap banner only appears when you open the app yourself.

## Known limitations / next steps

- The Mapbox category ids in `lib/stopCatalog.ts` (`gas_station`, `pharmacy`,
  `department_store`, `car_wash`, `coffee`, `park`) and the search-along-route parameters
  in `lib/mapbox/search.ts` haven't been checked against a live Mapbox account. If
  search-along-route fails, the client falls back to proximity searches at points along
  the route. Check these first if stops come back empty.
- The map is a static image. For an interactive map, swap `components/RouteMap.tsx` for
  `@rnmapbox/maps` (needs a development build).
- The active plan is held in memory. History stores a summary, not the full route.
