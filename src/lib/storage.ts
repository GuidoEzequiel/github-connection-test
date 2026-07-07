import AsyncStorage from '@react-native-async-storage/async-storage';
import { CycleSettings, JournalEntry, PeriodLog } from '../types';
import { todayISO } from './date';

const KEYS = {
  settings: '@cyclesync/settings',
  periodLog: '@cyclesync/periodLog',
  journal: '@cyclesync/journal',
} as const;

export const DEFAULT_SETTINGS: CycleSettings = {
  lastPeriodStart: todayISO(),
  cycleLength: 28,
  periodLength: 5,
  onboarded: false,
  notificationsEnabled: false,
  reminderHour: 20,
  reminderMinute: 0,
};

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function loadSettings(): Promise<CycleSettings> {
  return readJSON(KEYS.settings, DEFAULT_SETTINGS);
}

export async function saveSettings(settings: CycleSettings): Promise<void> {
  await writeJSON(KEYS.settings, settings);
}

export async function loadPeriodLog(): Promise<PeriodLog> {
  return readJSON(KEYS.periodLog, []);
}

export async function savePeriodLog(log: PeriodLog): Promise<void> {
  await writeJSON(KEYS.periodLog, log);
}

export async function loadJournal(): Promise<JournalEntry[]> {
  return readJSON(KEYS.journal, []);
}

export async function saveJournal(entries: JournalEntry[]): Promise<void> {
  await writeJSON(KEYS.journal, entries);
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.removeMany([KEYS.settings, KEYS.periodLog, KEYS.journal]);
}
