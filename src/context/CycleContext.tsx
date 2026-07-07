import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CycleSettings, JournalEntry, PeriodLog } from '../types';
import {
  DEFAULT_SETTINGS,
  loadJournal,
  loadPeriodLog,
  loadSettings,
  saveJournal,
  savePeriodLog,
  saveSettings,
  clearAllData,
} from '../lib/storage';
import { rescheduleAllNotifications, cancelAllNotifications } from '../lib/notifications';

interface CycleContextValue {
  loading: boolean;
  settings: CycleSettings;
  periodLog: PeriodLog;
  journal: JournalEntry[];
  updateSettings: (patch: Partial<CycleSettings>) => Promise<void>;
  completeOnboarding: (lastPeriodStart: string, cycleLength: number, periodLength: number) => Promise<void>;
  logPeriodStart: (date: string) => Promise<void>;
  upsertJournalEntry: (entry: JournalEntry) => Promise<void>;
  resetAllData: () => Promise<void>;
}

const CycleContext = createContext<CycleContextValue | undefined>(undefined);

export function CycleProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<CycleSettings>(DEFAULT_SETTINGS);
  const [periodLog, setPeriodLog] = useState<PeriodLog>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);

  useEffect(() => {
    (async () => {
      const [loadedSettings, loadedLog, loadedJournal] = await Promise.all([
        loadSettings(),
        loadPeriodLog(),
        loadJournal(),
      ]);
      setSettings(loadedSettings);
      setPeriodLog(loadedLog);
      setJournal(loadedJournal);
      setLoading(false);
    })();
  }, []);

  const updateSettings = useCallback(async (patch: Partial<CycleSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      rescheduleAllNotifications(next).catch((err) => console.warn('Failed to reschedule notifications', err));
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(
    async (lastPeriodStart: string, cycleLength: number, periodLength: number) => {
      const next: CycleSettings = {
        ...DEFAULT_SETTINGS,
        lastPeriodStart,
        cycleLength,
        periodLength,
        onboarded: true,
      };
      setSettings(next);
      await saveSettings(next);
      await savePeriodLog([lastPeriodStart]);
      setPeriodLog([lastPeriodStart]);
    },
    [],
  );

  const logPeriodStart = useCallback(
    async (date: string) => {
      setPeriodLog((prev) => {
        const next = Array.from(new Set([...prev, date])).sort();
        savePeriodLog(next);
        return next;
      });
      await updateSettings({ lastPeriodStart: date });
    },
    [updateSettings],
  );

  const upsertJournalEntry = useCallback(async (entry: JournalEntry) => {
    setJournal((prev) => {
      const next = [...prev.filter((e) => e.date !== entry.date), entry].sort((a, b) =>
        a.date.localeCompare(b.date),
      );
      saveJournal(next);
      return next;
    });
  }, []);

  const resetAllData = useCallback(async () => {
    await clearAllData();
    await cancelAllNotifications();
    setSettings(DEFAULT_SETTINGS);
    setPeriodLog([]);
    setJournal([]);
  }, []);

  const value = useMemo<CycleContextValue>(
    () => ({
      loading,
      settings,
      periodLog,
      journal,
      updateSettings,
      completeOnboarding,
      logPeriodStart,
      upsertJournalEntry,
      resetAllData,
    }),
    [loading, settings, periodLog, journal, updateSettings, completeOnboarding, logPeriodStart, upsertJournalEntry, resetAllData],
  );

  return <CycleContext.Provider value={value}>{children}</CycleContext.Provider>;
}

export function useCycle(): CycleContextValue {
  const ctx = useContext(CycleContext);
  if (!ctx) throw new Error('useCycle must be used within a CycleProvider');
  return ctx;
}
