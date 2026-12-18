import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PresetId } from '../content/copy';

const HISTORY_KEY = 'fl.history.v1';
const PREFS_KEY = 'fl.prefs.v1';
const MAX_HISTORY = 50;

export interface HistoryEntry {
  id: string;
  createdAt: string; // ISO
  destinationName: string;
  presetId: PresetId;
  eventName: string;
  minutesLate: number;
  stopCount: number;
}

export interface Prefs {
  presetId: PresetId;
  latenessMin: number;
  customEventName?: string;
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadHistory = () => readJson<HistoryEntry[]>(HISTORY_KEY, []);

export async function addHistory(entry: HistoryEntry): Promise<void> {
  const list = await loadHistory();
  const next = [entry, ...list.filter((e) => e.id !== entry.id)].slice(0, MAX_HISTORY);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
}

export const clearHistory = () => AsyncStorage.removeItem(HISTORY_KEY);

export const loadPrefs = () => readJson<Prefs | null>(PREFS_KEY, null);

export const savePrefs = (prefs: Prefs) => AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
