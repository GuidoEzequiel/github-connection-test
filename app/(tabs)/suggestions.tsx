import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useCycle } from '../../src/context/CycleContext';
import { getCycleStatus, PHASE_COLORS, PHASE_LABELS } from '../../src/lib/cycle';
import { SUGGESTIONS } from '../../src/data/suggestions';
import { SuggestionCard } from '../../src/components/SuggestionCard';
import { colors, spacing } from '../../src/theme/theme';
import { Phase } from '../../src/types';

const ALL_PHASES: Phase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export default function Suggestions() {
  const { settings } = useCycle();
  const status = getCycleStatus(settings);
  const [filter, setFilter] = useState<Phase | 'all'>(status.phase);

  const data = useMemo(
    () => (filter === 'all' ? SUGGESTIONS : SUGGESTIONS.filter((s) => s.phases.includes(filter))),
    [filter],
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Ideas</Text>
      <View style={styles.filterRow}>
        <Pressable
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>All</Text>
        </Pressable>
        {ALL_PHASES.map((phase) => {
          const active = filter === phase;
          const color = PHASE_COLORS[phase];
          return (
            <Pressable
              key={phase}
              style={[
                styles.filterChip,
                { borderColor: color },
                active && { backgroundColor: color, borderColor: color },
              ]}
              onPress={() => setFilter(phase)}
            >
              <Text style={[styles.filterText, { color: active ? '#fff' : color }, active && styles.filterTextActive]}>
                {PHASE_LABELS[phase]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <SuggestionCard suggestion={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingTop: spacing.lg },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: spacing.md, paddingHorizontal: spacing.lg },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.text, borderColor: colors.text },
  filterText: { fontSize: 13, fontWeight: '600', color: colors.text },
  filterTextActive: { color: '#fff' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
});
