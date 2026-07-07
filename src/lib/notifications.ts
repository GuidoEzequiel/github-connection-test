import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { CycleSettings } from '../types';
import { addDays, todayISO, toLocalDateTime } from './date';
import { getCycleDay, getPhaseForDay, PHASE_BLURBS, PHASE_LABELS } from './cycle';

const PHASE_LOOKAHEAD_DAYS = 60;

// expo-notifications' scheduling APIs are not implemented on web; local
// notifications there would throw rather than silently no-op.
const NOTIFICATIONS_SUPPORTED = Platform.OS !== 'web';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (!NOTIFICATIONS_SUPPORTED) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function scheduleDailyJournalReminder(hour: number, minute: number): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'How are you feeling today?',
      body: "Take a moment to log today's mood and energy in CycleSync.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

async function schedulePhaseTransitionNotifications(
  settings: Pick<CycleSettings, 'lastPeriodStart' | 'cycleLength' | 'periodLength'>,
): Promise<void> {
  const start = todayISO();
  let previousPhase = getPhaseForDay(getCycleDay(settings, start), settings);

  for (let i = 1; i <= PHASE_LOOKAHEAD_DAYS; i++) {
    const date = addDays(start, i);
    const phase = getPhaseForDay(getCycleDay(settings, date), settings);
    if (phase !== previousPhase) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Entering the ${PHASE_LABELS[phase]} phase`,
          body: PHASE_BLURBS[phase],
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: toLocalDateTime(date, 9, 0),
        },
      });
    }
    previousPhase = phase;
  }
}

/** Cancels every scheduled local notification and, if enabled, re-schedules
 * the daily journal reminder plus phase-transition alerts for the lookahead
 * window. Call this whenever settings (dates, lengths, reminder time, or the
 * enabled toggle) change. */
export async function rescheduleAllNotifications(settings: CycleSettings): Promise<void> {
  if (!NOTIFICATIONS_SUPPORTED) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.notificationsEnabled) return;

  const granted = await requestNotificationPermission();
  if (!granted) return;

  await scheduleDailyJournalReminder(settings.reminderHour, settings.reminderMinute);
  await schedulePhaseTransitionNotifications(settings);
}

export async function cancelAllNotifications(): Promise<void> {
  if (!NOTIFICATIONS_SUPPORTED) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
