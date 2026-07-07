import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useCycle } from '../../src/context/CycleContext';
import { todayISO } from '../../src/lib/date';
import { Card } from '../../src/components/Card';
import { colors, radius, spacing } from '../../src/theme/theme';
import { Energy, JournalEntry } from '../../src/types';

const MOODS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '🥰', label: 'Affectionate' },
  { emoji: '😐', label: 'Neutral' },
  { emoji: '😣', label: 'Irritable' },
  { emoji: '😔', label: 'Low' },
  { emoji: '😴', label: 'Tired' },
];

const SYMPTOMS = [
  'Cramps', 'Headache', 'Bloating', 'Fatigue', 'Tender breasts',
  'Acne', 'Cravings', 'Backache', 'Mood swings', 'Insomnia',
];

export default function Journal() {
  const { journal, upsertJournalEntry } = useCycle();
  const today = todayISO();
  const existing = useMemo(() => journal.find((e) => e.date === today), [journal, today]);

  const [mood, setMood] = useState(existing?.mood ?? MOODS[0].label);
  const [energy, setEnergy] = useState<Energy>(existing?.energy ?? 3);
  const [symptoms, setSymptoms] = useState<string[]>(existing?.symptoms ?? []);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [saved, setSaved] = useState(false);

  const toggleSymptom = (symptom: string) => {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom],
    );
    setSaved(false);
  };

  const handleSave = async () => {
    const entry: JournalEntry = { date: today, mood, energy, symptoms, notes };
    await upsertJournalEntry(entry);
    setSaved(true);
  };

  const history = useMemo(
    () => [...journal].filter((e) => e.date !== today).sort((a, b) => b.date.localeCompare(a.date)),
    [journal, today],
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Journal</Text>

      <Card style={styles.card}>
        <Text style={styles.cardLabel}>Today's check-in</Text>

        <Text style={styles.fieldLabel}>Mood</Text>
        <View style={styles.moodRow}>
          {MOODS.map((m) => (
            <Pressable
              key={m.label}
              style={[styles.moodChip, mood === m.label && styles.moodChipActive]}
              onPress={() => {
                setMood(m.label);
                setSaved(false);
              }}
            >
              <Text style={styles.moodEmoji}>{m.emoji}</Text>
              <Text style={[styles.moodLabel, mood === m.label && styles.moodLabelActive]}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.fieldLabel}>Energy</Text>
        <View style={styles.energyRow}>
          {([1, 2, 3, 4, 5] as Energy[]).map((level) => (
            <Pressable
              key={level}
              style={[styles.energyDot, energy >= level && styles.energyDotActive]}
              onPress={() => {
                setEnergy(level);
                setSaved(false);
              }}
            />
          ))}
        </View>

        <Text style={styles.fieldLabel}>Symptoms</Text>
        <View style={styles.symptomRow}>
          {SYMPTOMS.map((symptom) => (
            <Pressable
              key={symptom}
              style={[styles.symptomChip, symptoms.includes(symptom) && styles.symptomChipActive]}
              onPress={() => toggleSymptom(symptom)}
            >
              <Text
                style={[
                  styles.symptomText,
                  symptoms.includes(symptom) && styles.symptomTextActive,
                ]}
              >
                {symptom}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.fieldLabel}>Notes</Text>
        <TextInput
          style={styles.notesInput}
          multiline
          placeholder="Anything else worth remembering about today..."
          placeholderTextColor={colors.muted}
          value={notes}
          onChangeText={(text) => {
            setNotes(text);
            setSaved(false);
          }}
        />

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{saved ? 'Saved ✓' : 'Save today’s entry'}</Text>
        </Pressable>
      </Card>

      {history.length > 0 && (
        <>
          <Text style={styles.historyTitle}>History</Text>
          {history.map((entry) => (
            <Card key={entry.date} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyDate}>{entry.date}</Text>
                <Text style={styles.historyMood}>{entry.mood}</Text>
              </View>
              {entry.symptoms.length > 0 && (
                <Text style={styles.historySymptoms}>{entry.symptoms.join(', ')}</Text>
              )}
              {entry.notes ? <Text style={styles.historyNotes}>{entry.notes}</Text> : null}
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  card: { marginBottom: spacing.lg },
  cardLabel: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  moodChip: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 68,
  },
  moodChipActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
  moodEmoji: { fontSize: 20 },
  moodLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
  moodLabelActive: { color: colors.primary, fontWeight: '700' },
  energyRow: { flexDirection: 'row', gap: spacing.sm },
  energyDot: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  energyDotActive: { backgroundColor: colors.primary },
  symptomRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  symptomChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  symptomChipActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
  symptomText: { fontSize: 13, color: colors.text },
  symptomTextActive: { color: colors.primary, fontWeight: '700' },
  notesInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    minHeight: 72,
    textAlignVertical: 'top',
    color: colors.text,
    fontSize: 14,
  },
  saveButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  historyTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  historyCard: { marginBottom: spacing.sm },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  historyDate: { fontSize: 13, fontWeight: '700', color: colors.text },
  historyMood: { fontSize: 18 },
  historySymptoms: { fontSize: 12, color: colors.muted, marginBottom: spacing.xs },
  historyNotes: { fontSize: 13, color: colors.text },
});
