export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export interface CycleSettings {
  /** ISO date (yyyy-mm-dd) of the most recent period start */
  lastPeriodStart: string;
  /** Average full cycle length in days, start-to-start */
  cycleLength: number;
  /** Average number of days the period itself lasts */
  periodLength: number;
  onboarded: boolean;
  notificationsEnabled: boolean;
  /** 24h reminder time for the daily journal nudge */
  reminderHour: number;
  reminderMinute: number;
}

/** History of logged period start dates (ISO yyyy-mm-dd), most recent last */
export type PeriodLog = string[];

export type Energy = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry {
  /** ISO date (yyyy-mm-dd), one entry per day */
  date: string;
  mood: string;
  energy: Energy;
  symptoms: string[];
  notes: string;
}

export type SuggestionCategory = 'date-idea' | 'activity' | 'gesture' | 'self-care';

export interface Suggestion {
  id: string;
  title: string;
  description: string;
  phases: Phase[];
  category: SuggestionCategory;
  energyLevel: 'low' | 'medium' | 'high';
}

export interface CycleStatus {
  cycleDay: number;
  phase: Phase;
  daysUntilNextPeriod: number;
  nextPeriodDate: string;
  ovulationWindowStart: number;
  ovulationWindowEnd: number;
}
