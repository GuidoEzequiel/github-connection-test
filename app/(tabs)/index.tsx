import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useCycle } from '../../src/context/CycleContext';
import { getCycleStatus, PHASE_BLURBS, PHASE_COLORS, PHASE_LABELS } from '../../src/lib/cycle';
import { todayISO } from '../../src/lib/date';
import { suggestionsForPhase } from '../../src/data/suggestions';
import { Card } from '../../src/components/Card';
import { SuggestionCard } from '../../src/components/SuggestionCard';
import { colors, spacing } from '../../src/theme/theme';

export default function Home() {
  const { settings, logPeriodStart } = useCycle();
  const status = getCycleStatus(settings);
  const phaseColor = PHASE_COLORS[status.phase];

  const phaseSuggestions = suggestionsForPhase(status.phase);
  const featured = phaseSuggestions[status.cycleDay % phaseSuggestions.length];

  const nextPeriodLabel =
    status.daysUntilNextPeriod === 0
      ? 'Period starts today'
      : status.daysUntilNextPeriod === 1
        ? '1 day until next period'
        : `${status.daysUntilNextPeriod} days until next period`;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.greeting}>Today</Text>

      <Card style={[styles.phaseCard, { borderColor: phaseColor }]}>
        <Text style={[styles.phaseName, { color: phaseColor }]}>{PHASE_LABELS[status.phase]}</Text>
        <Text style={styles.cycleDay}>Cycle day {status.cycleDay} of {settings.cycleLength}</Text>
        <Text style={styles.blurb}>{PHASE_BLURBS[status.phase]}</Text>
        <View style={styles.divider} />
        <Text style={styles.nextPeriod}>{nextPeriodLabel}</Text>
      </Card>

      {status.daysUntilNextPeriod !== 0 && (
        <Pressable style={styles.logButton} onPress={() => logPeriodStart(todayISO())}>
          <Text style={styles.logButtonText}>Period started today?</Text>
        </Pressable>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today's idea</Text>
        <Pressable onPress={() => router.push('/suggestions')}>
          <Text style={styles.sectionLink}>See more</Text>
        </Pressable>
      </View>
      <SuggestionCard suggestion={featured} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.md,
  },
  phaseCard: {
    borderWidth: 2,
    marginBottom: spacing.md,
  },
  phaseName: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  cycleDay: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: spacing.sm,
  },
  blurb: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 21,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  nextPeriod: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  logButton: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    backgroundColor: colors.primaryMuted,
    marginBottom: spacing.lg,
  },
  logButtonText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});
