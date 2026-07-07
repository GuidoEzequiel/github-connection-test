import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCycle } from '../../src/context/CycleContext';
import { getCycleDay, getPhaseForDay, PHASE_COLORS, PHASE_LABELS } from '../../src/lib/cycle';
import { formatISODate, todayISO } from '../../src/lib/date';
import { colors, radius, spacing } from '../../src/theme/theme';
import { Phase } from '../../src/types';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface DayCell {
  iso: string;
  day: number;
}

function buildMonthMatrix(year: number, month: number): (DayCell | null)[][] {
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (DayCell | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ iso: formatISODate(new Date(year, month, day)), day });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (DayCell | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function isLoggedPeriodDay(iso: string, periodLog: string[], periodLength: number): boolean {
  return periodLog.some((start) => {
    const diff = (new Date(iso).getTime() - new Date(start).getTime()) / 86400000;
    return diff >= 0 && diff < periodLength;
  });
}

export default function CalendarScreen() {
  const { settings, periodLog, logPeriodStart } = useCycle();
  const today = todayISO();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState<string | null>(null);

  const weeks = useMemo(() => buildMonthMatrix(viewYear, viewMonth), [viewYear, viewMonth]);

  const goToMonth = (delta: number) => {
    let month = viewMonth + delta;
    let year = viewYear;
    if (month < 0) {
      month = 11;
      year -= 1;
    } else if (month > 11) {
      month = 0;
      year += 1;
    }
    setViewMonth(month);
    setViewYear(year);
    setSelected(null);
  };

  const handleLogPeriod = (iso: string) => {
    Alert.alert(
      'Log period start',
      `Set ${iso} as a period start date?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => logPeriodStart(iso) },
      ],
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Calendar</Text>

      <View style={styles.monthNav}>
        <Pressable onPress={() => goToMonth(-1)} hitSlop={12}>
          <Text style={styles.navArrow}>‹</Text>
        </Pressable>
        <Text style={styles.monthLabel}>
          {MONTH_LABELS[viewMonth]} {viewYear}
        </Text>
        <Pressable onPress={() => goToMonth(1)} hitSlop={12}>
          <Text style={styles.navArrow}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label, i) => (
          <Text key={i} style={styles.weekdayLabel}>{label}</Text>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={styles.weekRow}>
          {week.map((cell, di) => {
            if (!cell) return <View key={di} style={styles.dayCell} />;
            const cycleDay = getCycleDay(settings, cell.iso);
            const phase: Phase = getPhaseForDay(cycleDay, settings);
            const logged = isLoggedPeriodDay(cell.iso, periodLog, settings.periodLength);
            const isToday = cell.iso === today;
            const isSelected = cell.iso === selected;
            return (
              <Pressable
                key={di}
                style={styles.dayCell}
                onPress={() => setSelected(isSelected ? null : cell.iso)}
              >
                <View
                  style={[
                    styles.dayCircle,
                    { backgroundColor: `${PHASE_COLORS[phase]}${logged ? 'FF' : '33'}` },
                    isToday && styles.dayCircleToday,
                    isSelected && styles.dayCircleSelected,
                  ]}
                >
                  <Text style={[styles.dayNumber, logged && styles.dayNumberLogged]}>{cell.day}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}

      <View style={styles.legend}>
        {(Object.keys(PHASE_LABELS) as Phase[]).map((phase) => (
          <View key={phase} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: PHASE_COLORS[phase] }]} />
            <Text style={styles.legendLabel}>{PHASE_LABELS[phase]}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.legendHint}>Solid color = logged period days. Faded = predicted phase.</Text>

      {selected && (
        <View style={styles.selectedPanel}>
          <Text style={styles.selectedDate}>{selected}</Text>
          <Pressable style={styles.logButton} onPress={() => handleLogPeriod(selected)}>
            <Text style={styles.logButtonText}>Log period start on this day</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  navArrow: { fontSize: 28, color: colors.primary, paddingHorizontal: spacing.md },
  monthLabel: { fontSize: 17, fontWeight: '700', color: colors.text },
  weekdayRow: { flexDirection: 'row', marginBottom: spacing.xs },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
  },
  weekRow: { flexDirection: 'row', marginBottom: spacing.xs },
  dayCell: { flex: 1, alignItems: 'center', justifyContent: 'center', aspectRatio: 1 },
  dayCircle: {
    width: '80%',
    height: '80%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleToday: { borderWidth: 2, borderColor: colors.text },
  dayCircleSelected: { borderWidth: 2, borderColor: colors.primary },
  dayNumber: { fontSize: 13, color: colors.text },
  dayNumberLogged: { color: '#fff', fontWeight: '700' },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 12, color: colors.muted },
  legendHint: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  selectedPanel: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedDate: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  logButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  logButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
