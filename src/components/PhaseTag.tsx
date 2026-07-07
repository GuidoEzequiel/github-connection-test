import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Phase } from '../types';
import { PHASE_COLORS, PHASE_LABELS } from '../lib/cycle';
import { radius, spacing } from '../theme/theme';

export function PhaseTag({ phase }: { phase: Phase }) {
  const color = PHASE_COLORS[phase];
  return (
    <View style={[styles.tag, { backgroundColor: `${color}22`, borderColor: color }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{PHASE_LABELS[phase]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontWeight: '600',
    fontSize: 13,
  },
});
