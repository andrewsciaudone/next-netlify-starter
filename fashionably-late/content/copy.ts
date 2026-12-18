/**
 * Every joke, excuse and bit of narrator copy lives here. Edit freely.
 *
 * Tokens in excuse templates:
 *   {stop}  stop name ("Shell")          {road}  a road on the leg ("I-93 South")
 *   {eta}   arrival clock time ("6:42")  {min}   minutes until arrival
 *   {event} event name ("Thanksgiving")
 */
import type { StopCategory } from '../lib/types';

export type PresetId = 'thanksgiving' | 'inlaws' | 'babyshower' | 'recital' | 'workparty' | 'custom';

export interface Preset {
  id: PresetId;
  label: string;
  emoji: string;
  /** "You avoided 1 hr 12 min of ___" */
  avoidedTarget: string;
  /** Narrator line when the preset is selected. */
  narrator: string;
}

export const PRESETS: Preset[] = [
  {
    id: 'thanksgiving',
    label: 'Thanksgiving',
    emoji: '🦃',
    avoidedTarget: 'your uncle explaining the economy',
    narrator: 'Gratitude is best expressed from the car.',
  },
  {
    id: 'inlaws',
    label: 'In-laws',
    emoji: '🫖',
    avoidedTarget: 'questions about "when you\'re finally buying a house"',
    narrator: 'They love you. They love you less at minute 40.',
  },
  {
    id: 'babyshower',
    label: 'Baby shower',
    emoji: '🍼',
    avoidedTarget: 'guess-the-melted-candy-bar-in-the-diaper',
    narrator: 'The games start on time. You do not.',
  },
  {
    id: 'recital',
    label: 'Recital',
    emoji: '🎻',
    avoidedTarget: 'other people\'s children playing "Für Elise"',
    narrator: 'Your kid is on 14th. Act accordingly.',
  },
  {
    id: 'workparty',
    label: 'Work holiday party',
    emoji: '🎄',
    avoidedTarget: 'Secret Santa and unpaid small talk',
    narrator: 'Attendance is "optional." So is punctuality.',
  },
  {
    id: 'custom',
    label: 'Custom',
    emoji: '🫠',
    avoidedTarget: 'small talk',
    narrator: 'Whatever it is, you\'d rather be in traffic.',
  },
];

export const presetById = (id: PresetId) => PRESETS.find((p) => p.id === id) ?? PRESETS[PRESETS.length - 1];

export interface LatenessStop {
  min: number;
  label: string;
  narrator: string;
}

export const LATENESS_STOPS: LatenessStop[] = [
  { min: 10, label: 'Fashionably', narrator: 'Late enough to be noticed. Not enough to be discussed.' },
  { min: 30, label: 'Missed the toast', narrator: 'Someone else can raise a glass to "family."' },
  { min: 60, label: 'Arrive for dessert', narrator: 'Skip the main event. Keep the pie.' },
  { min: 90, label: "They're cleaning up", narrator: 'You will offer to help. It will be too late. Tragic.' },
];

export const LATENESS_MIN = 5;
export const LATENESS_MAX = 150;

export const latenessStopFor = (min: number): LatenessStop =>
  [...LATENESS_STOPS].reverse().find((s) => min >= s.min) ?? LATENESS_STOPS[0];

export const copy = {
  appName: 'Fashionably Late',
  tagline: 'Always on the way. Never quite there.',

  home: {
    title: 'Where are you (reluctantly) going?',
    destinationPlaceholder: 'Grandma\'s, the venue…',
    fromLabel: 'From',
    fromCurrent: 'Current location',
    fromLocating: 'Finding you (unfortunately)…',
    fromDenied: 'No location access. Search for a starting point instead.',
    fromPlaceholder: 'Starting point',
    eventStartLabel: 'Event starts',
    presetLabel: 'What are we avoiding?',
    customNamePlaceholder: 'Name the obligation',
    latenessLabel: 'How late?',
    departureLabel: 'Leaving',
    departureNow: 'Now',
    planButton: 'Plan my delay',
    planning: 'Consulting the department of excuses…',
    missingDestination: 'Pick a destination. Even a reluctant one.',
    missingOrigin: 'We need to know where you\'re (not) leaving from.',
    missingToken: 'No Mapbox token. Add EXPO_PUBLIC_MAPBOX_TOKEN to .env and restart.',
    historyLink: 'Past escapes',
  },

  route: {
    title: 'Your route to mild disappointment',
    totalDrive: 'Driving',
    totalStops: 'Stops',
    arrival: 'Arrive',
    minutesLate: (m: number) =>
      m <= 0 ? `${Math.abs(m)} min early. Who raised you?` : `${m} min late. Plausibly.`,
    stopsHeader: 'Errands of great importance',
    finalLeg: 'Then, regrettably, your destination',
    noStops: 'No stops needed. Traffic is doing the work for you.',
    startDriving: 'Start driving',
    startDrivingGoogle: 'Start driving (Google Maps)',
    startDrivingApple: 'Apple Maps (one stop at a time)',
    appleNote: 'Apple Maps only takes one destination per link. Come back here after each stop for the next.',
    nextStop: (name: string) => `Next errand: ${name}`,
    arrivedButton: "I've arrived (regrettably)",
    arrivedBanner: 'Made it? Collect your recap.',
    status: {
      on_target: 'Perfectly, believably late.',
      short: 'We ran out of plausible errands. You\'ll have to be a little less late. Brave.',
      over: 'Slightly later than planned. Nobody will check.',
      already_late: "You're already late without trying. Natural talent.",
    },
    excusesHeader: 'Pre-written texts',
    excusesSafety:
      'Send these before you drive, or have a passenger send them. Eyes on the road. Phone in the cupholder.',
    copyButton: 'Copy',
    copied: 'Copied',
    shareButton: 'Share',
    copyAllButton: 'Copy all for a passenger',
    sendAround: (time: string) => `around ${time}`,
    sendNow: 'before you leave',
  },

  recap: {
    title: 'Recap',
    avoided: 'You avoided',
    of: 'of',
    footer: 'Arrived fashionably late with Fashionably Late',
    stopsLine: (n: number) => (n === 1 ? '1 essential errand' : `${n} essential errands`),
    onTime: 'You arrived on time. We are not angry, just disappointed.',
    share: 'Share to Stories',
    saving: 'Rendering your alibi…',
    back: 'Done',
  },

  history: {
    title: 'Past escapes',
    empty: 'No escapes yet. Everyone has to start somewhere. Late, ideally.',
    clear: 'Clear history',
    late: (m: number) => `${m} min late`,
  },

  safety: {
    footer: 'We only add stops and longer legal routes. Drive the speed limit. Being late is the point.',
  },
};

/** Category names as they appear in the stop list. */
export const STOP_LABELS: Record<StopCategory, { label: string; emoji: string; reason: string }> = {
  gas: { label: 'Gas', emoji: '⛽', reason: 'Running on fumes (emotionally and literally).' },
  gift: { label: 'Last-minute gift', emoji: '🎁', reason: 'Showing up empty-handed would be rude.' },
  carwash: { label: 'Car wash', emoji: '🫧', reason: 'Can\'t arrive in a dirty car. What would people say.' },
  coffee: { label: 'Coffee', emoji: '☕', reason: 'You need to be alert for the conversations you\'re avoiding.' },
  scenic: { label: 'Scenic detour', emoji: '🌳', reason: 'Took "the pretty way." It\'s called self-care.' },
};

/** Texts timed to the start of the trip. */
export const EXCUSES_DEPARTURE: string[] = [
  'Leaving now! ETA {eta} 🚗',
  'Heading out, see you around {eta}!',
  'On my way!! Traffic looks rough on {road} 😬',
];

/** Texts tied to a specific stop category. */
export const EXCUSES_BY_STOP: Record<StopCategory, string[]> = {
  gas: [
    'Had to stop for gas, almost there!',
    'Gas light came on 🙃 quick stop, be there by {eta}',
    'Grabbing gas at {stop}, won\'t be long!',
  ],
  gift: [
    'Grabbing something so I don\'t show up empty-handed 🎁',
    'Quick stop at {stop}, need to get a card!',
    'Picking up a little something, be there around {eta}',
  ],
  carwash: [
    'Car was SO gross, quick wash, sorry!!',
    'Stuck in the car wash line 🫧 almost done',
  ],
  coffee: [
    'Stopping for coffee, want anything?? ☕',
    'Quick {stop} run, I\'ll be way more fun, promise',
  ],
  scenic: [
    'GPS took me a weird way 🙄 be there by {eta}',
    'Detour on {road}, rerouting!',
    'Took a wrong turn near {road}, fixing it!',
  ],
};

/** General traffic/road texts, used between stops. */
export const EXCUSES_ROAD: string[] = [
  'Stuck behind an accident on {road} 😩',
  'Traffic on {road} is insane rn',
  'Construction on {road}, of course',
  '{min} min out!',
];

/** Final approach. */
export const EXCUSES_ARRIVAL: string[] = [
  'Almost there!! Save me a plate 🙏',
  'Pulling in at {eta}, sorry sorry sorry',
  '5 min away, start without me!',
];
