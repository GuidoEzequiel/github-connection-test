import { CycleSettings, CycleStatus, Phase } from '../types';
import { addDays, daysBetween, todayISO } from './date';

/** Luteal phase length is hormonally the most stable part of the cycle
 * (roughly a fixed 14 days), so ovulation is estimated backwards from the
 * next expected period rather than forwards from day 1. */
const LUTEAL_LENGTH = 14;

export const PHASE_LABELS: Record<Phase, string> = {
  menstrual: 'Menstrual',
  follicular: 'Follicular',
  ovulation: 'Ovulation',
  luteal: 'Luteal',
};

export const PHASE_COLORS: Record<Phase, string> = {
  menstrual: '#D64550',
  follicular: '#E8A33D',
  ovulation: '#3DA35D',
  luteal: '#6C5CE7',
};

export const PHASE_BLURBS: Record<Phase, string> = {
  menstrual: 'Energy is at its lowest. Comfort, rest, and low-key closeness go a long way.',
  follicular: 'Energy is rising. A great window for new plans, plans and light adventure.',
  ovulation: 'Energy and sociability peak. Good time for bigger dates and shared activities.',
  luteal: 'Energy is winding down and sensitivity rises. Patience and reassurance matter most.',
};

/** 1-indexed day within the current cycle, wrapping using cycleLength. */
export function getCycleDay(settings: Pick<CycleSettings, 'lastPeriodStart' | 'cycleLength'>, onDate: string = todayISO()): number {
  const elapsed = daysBetween(settings.lastPeriodStart, onDate);
  const mod = ((elapsed % settings.cycleLength) + settings.cycleLength) % settings.cycleLength;
  return mod + 1;
}

export function getOvulationWindow(settings: Pick<CycleSettings, 'cycleLength' | 'periodLength'>): { start: number; end: number } {
  const ovulationDay = Math.max(settings.periodLength + 1, settings.cycleLength - LUTEAL_LENGTH);
  return {
    start: Math.max(1, ovulationDay - 1),
    end: Math.min(settings.cycleLength, ovulationDay + 1),
  };
}

export function getPhaseForDay(
  cycleDay: number,
  settings: Pick<CycleSettings, 'cycleLength' | 'periodLength'>,
): Phase {
  if (cycleDay <= settings.periodLength) return 'menstrual';
  const { start, end } = getOvulationWindow(settings);
  if (cycleDay < start) return 'follicular';
  if (cycleDay <= end) return 'ovulation';
  return 'luteal';
}

/** Days from `onDate` until the next predicted period start (0 if `onDate` is one). */
export function getDaysUntilNextPeriod(
  settings: Pick<CycleSettings, 'lastPeriodStart' | 'cycleLength'>,
  onDate: string = todayISO(),
): number {
  const cycleDay = getCycleDay(settings, onDate);
  return (settings.cycleLength - (cycleDay - 1)) % settings.cycleLength;
}

export function getNextPeriodDate(
  settings: Pick<CycleSettings, 'lastPeriodStart' | 'cycleLength'>,
  onDate: string = todayISO(),
): string {
  return addDays(onDate, getDaysUntilNextPeriod(settings, onDate));
}

export function getCycleStatus(
  settings: Pick<CycleSettings, 'lastPeriodStart' | 'cycleLength' | 'periodLength'>,
  onDate: string = todayISO(),
): CycleStatus {
  const cycleDay = getCycleDay(settings, onDate);
  const phase = getPhaseForDay(cycleDay, settings);
  const daysUntilNextPeriod = getDaysUntilNextPeriod(settings, onDate);
  const nextPeriodDate = addDays(onDate, daysUntilNextPeriod);
  const { start, end } = getOvulationWindow(settings);
  return {
    cycleDay,
    phase,
    daysUntilNextPeriod,
    nextPeriodDate,
    ovulationWindowStart: start,
    ovulationWindowEnd: end,
  };
}
