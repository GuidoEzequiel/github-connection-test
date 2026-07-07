import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Suggestion } from '../types';
import { Card } from './Card';
import { colors, spacing } from '../theme/theme';

const CATEGORY_LABELS: Record<Suggestion['category'], string> = {
  'date-idea': 'Date idea',
  activity: 'Activity',
  gesture: 'Small gesture',
  'self-care': 'Self-care',
};

const ENERGY_LABELS: Record<Suggestion['energyLevel'], string> = {
  low: 'Low energy',
  medium: 'Medium energy',
  high: 'High energy',
};

export function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  return (
    <Card style={styles.card}>
      <View style={styles.metaRow}>
        <Text style={styles.category}>{CATEGORY_LABELS[suggestion.category]}</Text>
        <Text style={styles.energy}>{ENERGY_LABELS[suggestion.energyLevel]}</Text>
      </View>
      <Text style={styles.title}>{suggestion.title}</Text>
      <Text style={styles.description}>{suggestion.description}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  category: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  energy: {
    color: colors.muted,
    fontSize: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
  },
});
