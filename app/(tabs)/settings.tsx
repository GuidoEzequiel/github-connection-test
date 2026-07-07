import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useCycle } from '../../src/context/CycleContext';
import { Card } from '../../src/components/Card';
import { Stepper } from '../../src/components/Stepper';
import { colors, radius, spacing } from '../../src/theme/theme';

const MINUTE_OPTIONS = [0, 15, 30, 45];

export default function Settings() {
  const { settings, updateSettings, resetAllData } = useCycle();

  const handleReset = () => {
    Alert.alert(
      'Reset all data',
      'This clears your cycle settings, period history, and journal entries. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            router.replace('/onboarding');
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <Card style={styles.card}>
        <Text style={styles.cardLabel}>Cycle</Text>
        <Stepper
          label="Average cycle length"
          value={settings.cycleLength}
          suffix="days"
          min={18}
          max={45}
          onChange={(cycleLength) => updateSettings({ cycleLength })}
        />
        <Stepper
          label="Average period length"
          value={settings.periodLength}
          suffix="days"
          min={1}
          max={10}
          onChange={(periodLength) => updateSettings({ periodLength })}
        />
        <Text style={styles.hint}>
          To log a new period start date, use the Calendar tab and tap the day it began.
        </Text>
      </Card>

      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchLabelGroup}>
            <Text style={styles.cardLabel}>Reminders</Text>
            <Text style={styles.hint}>Daily journal nudge and phase-change alerts.</Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={(notificationsEnabled) => updateSettings({ notificationsEnabled })}
            trackColor={{ true: colors.primary }}
          />
        </View>

        {settings.notificationsEnabled && (
          <>
            <Stepper
              label="Reminder hour"
              value={settings.reminderHour}
              suffix=":00-ish"
              min={0}
              max={23}
              onChange={(reminderHour) => updateSettings({ reminderHour })}
            />
            <Text style={styles.fieldLabel}>Reminder minute</Text>
            <View style={styles.minuteRow}>
              {MINUTE_OPTIONS.map((minute) => (
                <Pressable
                  key={minute}
                  style={[
                    styles.minuteChip,
                    settings.reminderMinute === minute && styles.minuteChipActive,
                  ]}
                  onPress={() => updateSettings({ reminderMinute: minute })}
                >
                  <Text
                    style={[
                      styles.minuteText,
                      settings.reminderMinute === minute && styles.minuteTextActive,
                    ]}
                  >
                    :{String(minute).padStart(2, '0')}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </Card>

      <Pressable style={styles.resetButton} onPress={handleReset}>
        <Text style={styles.resetButtonText}>Reset all data</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  cardLabel: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  hint: { fontSize: 12, color: colors.muted, marginTop: spacing.sm, lineHeight: 17 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabelGroup: { flex: 1, marginRight: spacing.md },
  minuteRow: { flexDirection: 'row', gap: spacing.sm },
  minuteChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  minuteChipActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
  minuteText: { fontSize: 13, color: colors.text },
  minuteTextActive: { color: colors.primary, fontWeight: '700' },
  resetButton: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#D64550',
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  resetButtonText: { color: '#D64550', fontWeight: '700', fontSize: 15 },
});
