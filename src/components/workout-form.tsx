import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card } from '@/components/card';
import { TextField } from '@/components/text-field';
import { muscleGroupLabels, muscleGroups } from '@/constants/muscle-groups';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing, type ThemeColors } from '@/theme/colors';
import { emptyExercise, emptySet, type DraftErrors, type ExerciseDraft, type WorkoutDraft } from '@/utils/workout-draft';

type Props = {
  draft: WorkoutDraft;
  errors: DraftErrors;
  onChange: (draft: WorkoutDraft) => void;
};

export function WorkoutForm({ draft, errors, onChange }: Props) {
  const colors = useThemeColors();

  const set = <K extends keyof WorkoutDraft>(key: K, value: WorkoutDraft[K]) => onChange({ ...draft, [key]: value });

  const updateExercise = (key: string, patch: Partial<ExerciseDraft>) =>
    set(
      'exercises',
      draft.exercises.map((ex) => (ex.key === key ? { ...ex, ...patch } : ex)),
    );

  const removeExercise = (key: string) =>
    set(
      'exercises',
      draft.exercises.filter((ex) => ex.key !== key),
    );

  return (
    <View style={styles.form}>
      <Card style={styles.section}>
        <TextField
          label="Name"
          placeholder="z. B. Beine & Po"
          value={draft.name}
          onChangeText={(v) => set('name', v)}
          error={errors.name}
        />
        <TextField
          label="Beschreibung (optional)"
          placeholder="Worum geht es in diesem Workout?"
          value={draft.description}
          onChangeText={(v) => set('description', v)}
          multiline
          style={styles.multiline}
        />
        <TextField
          label="Dauer (Minuten)"
          placeholder="45"
          value={draft.durationMin}
          onChangeText={(v) => set('durationMin', v)}
          keyboardType="number-pad"
          error={errors.durationMin}
        />
      </Card>

      <Text style={[styles.heading, { color: colors.text }]}>Übungen</Text>
      {errors.exercises ? <Text style={{ color: colors.primary }}>{errors.exercises}</Text> : null}

      {draft.exercises.map((ex, index) => (
        <ExerciseEditor
          key={ex.key}
          index={index}
          exercise={ex}
          errors={errors}
          colors={colors}
          onChange={(patch) => updateExercise(ex.key, patch)}
          onRemove={() => removeExercise(ex.key)}
        />
      ))}

      <Pressable
        onPress={() => set('exercises', [...draft.exercises, emptyExercise()])}
        accessibilityRole="button"
        style={[styles.addButton, { borderColor: colors.primary }]}>
        <Ionicons name="add" size={20} color={colors.primary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <Text style={[styles.addText, { color: colors.primary }]}>Übung hinzufügen</Text>
      </Pressable>
    </View>
  );
}

type ExerciseEditorProps = {
  index: number;
  exercise: ExerciseDraft;
  errors: DraftErrors;
  colors: ThemeColors;
  onChange: (patch: Partial<ExerciseDraft>) => void;
  onRemove: () => void;
};

function ExerciseEditor({ index, exercise, errors, colors, onChange, onRemove }: ExerciseEditorProps) {
  const inputStyle = [styles.setInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }];

  return (
    <Card style={styles.section}>
      <View style={styles.exerciseHeader}>
        <Text style={[styles.subheading, { color: colors.textMuted }]}>Übung {index + 1}</Text>
        <Pressable onPress={onRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Übung ${index + 1} entfernen`}>
          <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
        </Pressable>
      </View>

      <TextField
        label="Name"
        placeholder="z. B. Kniebeuge"
        value={exercise.name}
        onChangeText={(name) => onChange({ name })}
        error={errors[`exercise.${exercise.key}.name`]}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {muscleGroups.map((group) => {
          const selected = group === exercise.muscleGroup;
          return (
            <Pressable
              key={group}
              onPress={() => onChange({ muscleGroup: group })}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[
                styles.chip,
                { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primary : 'transparent' },
              ]}>
              <Text style={{ color: selected ? '#FFFFFF' : colors.text, fontSize: 13 }}>{muscleGroupLabels[group]}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.hint, { color: colors.textMuted }]}>
        Startwerte fürs erste Training – danach werden die Werte vom letzten Mal vorgeschlagen.
      </Text>

      {exercise.sets.map((s, i) => {
        const repsError = errors[`set.${s.key}.reps`];
        const weightError = errors[`set.${s.key}.weightKg`];
        return (
          <View key={s.key}>
            <View style={styles.setRow}>
              <Text style={[styles.setLabel, { color: colors.textMuted }]}>Satz {i + 1}</Text>
              <TextInput
                value={s.reps}
                onChangeText={(reps) => onChange({ sets: exercise.sets.map((x) => (x.key === s.key ? { ...x, reps } : x)) })}
                placeholder="Wdh."
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                accessibilityLabel={`Satz ${i + 1} Wiederholungen`}
                style={[inputStyle, repsError ? { borderColor: colors.primary } : null]}
              />
              <TextInput
                value={s.weightKg}
                onChangeText={(weightKg) =>
                  onChange({ sets: exercise.sets.map((x) => (x.key === s.key ? { ...x, weightKg } : x)) })
                }
                placeholder="kg"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                accessibilityLabel={`Satz ${i + 1} Gewicht in Kilogramm`}
                style={[inputStyle, weightError ? { borderColor: colors.primary } : null]}
              />
              <Pressable
                onPress={() => onChange({ sets: exercise.sets.filter((x) => x.key !== s.key) })}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Satz ${i + 1} entfernen`}>
                <Ionicons name="close-circle-outline" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            {repsError || weightError ? (
              <Text style={[styles.setError, { color: colors.primary }]}>{[repsError, weightError].filter(Boolean).join(' · ')}</Text>
            ) : null}
          </View>
        );
      })}
      {errors[`exercise.${exercise.key}.sets`] ? (
        <Text style={{ color: colors.primary }}>{errors[`exercise.${exercise.key}.sets`]}</Text>
      ) : null}

      <Pressable
        onPress={() => onChange({ sets: [...exercise.sets, emptySet(exercise.sets.at(-1))] })}
        accessibilityRole="button"
        style={styles.addSet}>
        <Ionicons name="add-circle-outline" size={18} color={colors.primary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <Text style={{ color: colors.primary, fontWeight: '600' }}>Satz hinzufügen</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  section: { gap: spacing.md },
  heading: { fontSize: 17, fontWeight: '600' },
  subheading: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  exerciseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chips: { gap: spacing.sm },
  hint: { fontSize: 12 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  setLabel: { width: 56, fontSize: 14 },
  setInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    fontSize: 16,
    textAlign: 'center',
  },
  setError: { fontSize: 12, marginLeft: 64, marginTop: 2 },
  addSet: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start' },
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  addText: { fontSize: 16, fontWeight: '600' },
});
