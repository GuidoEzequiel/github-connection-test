import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useCycle } from '../src/context/CycleContext';
import { addDays, todayISO } from '../src/lib/date';
import { Stepper } from '../src/components/Stepper';
import { colors, radius, spacing } from '../src/theme/theme';

const DAYS_AGO_OPTIONS = [0, 1, 2, 3, 5, 7];

export default function Onboarding() {
  const { completeOnboarding } = useCycle();
  const [daysAgo, setDaysAgo] = useState(0);
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    setSaving(true);
    const lastPeriodStart = addDays(todayISO(), -daysAgo);
    await completeOnboarding(lastPeriodStart, cycleLength, periodLength);
    router.replace('/(tabs)');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome to CycleSync</Text>
      <Text style={styles.subtitle}>
        A few quick questions so we can track the cycle and surface thoughtful, phase-aware ideas.
      </Text>

      <Text style={styles.sectionLabel}>When did the last period start?</Text>
      <View style={styles.chipRow}>
        {DAYS_AGO_OPTIONS.map((option) => (
          <Pressable
            key={option}
            onPress={() => setDaysAgo(option)}
            style={[styles.chip, daysAgo === option && styles.chipActive]}
          >
            <Text style={[styles.chipText, daysAgo === option && styles.chipTextActive]}>
              {option === 0 ? 'Today' : option === 1 ? 'Yesterday' : `${option} days ago`}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <Stepper label="Average cycle length" value={cycleLength} suffix="days" min={18} max={45} onChange={setCycleLength} />
        <Stepper label="Average period length" value={periodLength} suffix="days" min={1} max={10} onChange={setPeriodLength} />
      </View>

      <Text style={styles.hint}>
        Not sure of the exact numbers? 28-day cycles and 5-day periods are typical defaults — you
        can always refine this later in Settings.
      </Text>

      <Pressable style={styles.button} onPress={handleContinue} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Saving…' : 'Get started'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    paddingTop: spacing.xl * 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontSize: 14,
  },
  chipTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
    marginBottom: spacing.xl,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
