import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/card';
import { Stepper } from '@/components/stepper';
import { muscleGroupLabels } from '@/constants/muscle-groups';
import { useSessions } from '@/context/sessions';
import { useWorkouts } from '@/context/workouts';
import { useThemeColors } from '@/hooks/use-theme-colors';
import type { SessionInput } from '@/types/fitness';
import { formatDate } from '@/utils/date';
import { newId } from '@/utils/id';
import { buildLiveExercises, parseDecimal, step, type LiveExercise, type LiveSet } from '@/utils/session';
import { useWorkoutLiveActivity } from '@/live-activity/use-workout-live-activity';
import { radius, spacing } from '@/theme/colors';

function formatElapsed(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

export default function WorkoutSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const { getById } = useWorkouts();
  const { sessions, create } = useSessions();
  const workout = getById(id);

  const [startedAt] = useState(() => new Date());
  const [now, setNow] = useState(() => Date.now());
  const [exercises, setExercises] = useState<LiveExercise[]>(() => (workout ? buildLiveExercises(workout, sessions) : []));
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsed = formatElapsed(now - startedAt.getTime());
  const allSets = exercises.flatMap((e) => e.sets);
  const doneCount = allSets.filter((s) => s.done).length;

  const updateSet = (exerciseId: string, key: string, patch: Partial<LiveSet>) => {
    setTouched(true);
    setExercises((prev) =>
      prev.map((ex) =>
        ex.exerciseId === exerciseId ? { ...ex, sets: ex.sets.map((s) => (s.key === key ? { ...s, ...patch } : s)) } : ex,
      ),
    );
  };

  const toggleDone = (exerciseId: string, set: LiveSet) => {
    void Haptics.impactAsync(set.done ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
    updateSet(exerciseId, set.key, { done: !set.done });
  };

  useWorkoutLiveActivity({
    workoutName: workout?.name ?? '',
    startedAt,
    exercises,
    onAction: (target, { exercise, set }) => {
      if (target === 'set-done') return updateSet(exercise.exerciseId, set.key, { done: true });
      updateSet(exercise.exerciseId, set.key, { reps: step(set.reps, target === 'reps-plus' ? 1 : -1) });
    },
  });

  const addSet = (exerciseId: string) => {
    setTouched(true);
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.exerciseId !== exerciseId) return ex;
        const last = ex.sets.at(-1);
        return { ...ex, sets: [...ex.sets, { key: newId(), reps: last?.reps ?? '', weightKg: last?.weightKg ?? '', done: false }] };
      }),
    );
  };

  const removeSet = (exerciseId: string, key: string) => {
    setTouched(true);
    setExercises((prev) =>
      prev.map((ex) => (ex.exerciseId === exerciseId ? { ...ex, sets: ex.sets.filter((s) => s.key !== key) } : ex)),
    );
  };

  const save = async (includeOpen: boolean) => {
    if (!workout) return;
    const input: SessionInput = {
      workoutId: workout.id,
      workoutName: workout.name,
      startedAt: startedAt.toISOString(),
      finishedAt: new Date().toISOString(),
      exercises: exercises
        .map((ex) => ({
          exerciseId: ex.exerciseId,
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          sets: ex.sets
            .filter((s) => includeOpen || s.done)
            .map((s) => ({ reps: Math.round(parseDecimal(s.reps) ?? 0), weightKg: parseDecimal(s.weightKg) || undefined }))
            .filter((s) => s.reps > 0),
        }))
        .filter((ex) => ex.sets.length > 0),
    };

    if (input.exercises.length === 0) {
      Alert.alert('Nichts zu speichern', 'Trage bei mindestens einem Satz Wiederholungen ein.');
      return;
    }

    setSaving(true);
    try {
      await create(input);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      setSaving(false);
      Alert.alert('Speichern fehlgeschlagen', 'Bitte versuche es erneut.');
    }
  };

  const finish = () => {
    const open = allSets.length - doneCount;
    if (open === 0) return void save(false);
    if (doneCount === 0) {
      Alert.alert('Noch nichts abgehakt', 'Sollen alle Sätze mit den eingetragenen Werten gespeichert werden?', [
        { text: 'Weiter trainieren', style: 'cancel' },
        { text: 'Alle speichern', onPress: () => void save(true) },
      ]);
      return;
    }
    Alert.alert(
      `${open} ${open === 1 ? 'Satz' : 'Sätze'} offen`,
      'Nur abgehakte Sätze speichern oder offene mit übernehmen?',
      [
        { text: 'Weiter trainieren', style: 'cancel' },
        { text: 'Nur abgehakte', onPress: () => void save(false) },
        { text: 'Alle speichern', onPress: () => void save(true) },
      ],
    );
  };

  const cancel = () => {
    if (!touched) return router.back();
    Alert.alert('Training abbrechen?', 'Die Eingaben dieses Trainings werden nicht gespeichert.', [
      { text: 'Weiter trainieren', style: 'cancel' },
      { text: 'Abbrechen', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  if (!workout) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ title: 'Training' }} />
        <Text style={{ color: colors.textMuted }}>Dieses Workout existiert nicht mehr.</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: workout.name,
          gestureEnabled: false,
          headerLeft: () => (
            <Pressable onPress={cancel} hitSlop={8} accessibilityRole="button" style={styles.headerButton}>
              <Text style={{ color: colors.text, fontSize: 16 }}>Abbrechen</Text>
            </Pressable>
          ),
          headerRight: () =>
            saving ? (
              <ActivityIndicator color={colors.primary} style={styles.headerButton} />
            ) : (
              <Pressable onPress={finish} hitSlop={8} accessibilityRole="button" style={styles.headerButton}>
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '700' }}>Fertig</Text>
              </Pressable>
            ),
        }}
      />
      <KeyboardAvoidingView
        style={[styles.flex, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled">
          <View style={styles.statusRow}>
            <Text style={[styles.timer, { color: colors.text }]} accessibilityLabel={`Trainingsdauer ${elapsed}`}>
              {elapsed}
            </Text>
            <Text style={{ color: colors.textMuted }}>
              {doneCount}/{allSets.length} Sätze
            </Text>
          </View>

          {exercises.map((ex) => (
            <Card key={ex.exerciseId} style={styles.exercise}>
              <View>
                <Text style={[styles.name, { color: colors.text }]}>{ex.name}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                  {muscleGroupLabels[ex.muscleGroup]} ·{' '}
                  {ex.lastDate ? `Werte vom ${formatDate(new Date(ex.lastDate))}` : 'Erstes Mal – Startwerte aus dem Plan'}
                </Text>
              </View>

              <View style={styles.headerRow}>
                <Text style={[styles.colIndex, styles.colLabel, { color: colors.textMuted }]}>Satz</Text>
                <Text style={[styles.colFlex, styles.colLabel, { color: colors.textMuted }]}>Wdh.</Text>
                <Text style={[styles.colFlex, styles.colLabel, { color: colors.textMuted }]}>kg</Text>
                <View style={styles.colCheck} />
              </View>

              {ex.sets.map((set, i) => (
                <View
                  key={set.key}
                  style={[styles.setRow, set.done && { backgroundColor: `${colors.success}22`, borderRadius: radius.sm }]}>
                  <Pressable
                    onLongPress={() => removeSet(ex.exerciseId, set.key)}
                    accessibilityLabel={`${ex.name} Satz ${i + 1}`}
                    accessibilityHint="Lange drücken, um den Satz zu entfernen"
                    style={styles.colIndex}>
                    <Text style={[styles.index, { color: colors.textMuted }]}>{i + 1}</Text>
                  </Pressable>
                  <Stepper
                    label={`${ex.name} Satz ${i + 1} Wiederholungen`}
                    value={set.reps}
                    onChange={(reps) => updateSet(ex.exerciseId, set.key, { reps })}
                    increment={1}
                    placeholder="0"
                    muted={!set.done}
                  />
                  <Stepper
                    label={`${ex.name} Satz ${i + 1} Gewicht`}
                    value={set.weightKg}
                    onChange={(weightKg) => updateSet(ex.exerciseId, set.key, { weightKg })}
                    increment={2.5}
                    placeholder="–"
                    decimal
                    muted={!set.done}
                  />
                  <Pressable
                    onPress={() => toggleDone(ex.exerciseId, set)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: set.done }}
                    accessibilityLabel={`${ex.name} Satz ${i + 1} erledigt`}
                    style={[
                      styles.check,
                      { borderColor: set.done ? colors.success : colors.border, backgroundColor: set.done ? colors.success : 'transparent' },
                    ]}>
                    <Ionicons name="checkmark" size={22} color={set.done ? '#FFFFFF' : colors.textMuted} />
                  </Pressable>
                </View>
              ))}

              <View style={styles.setActions}>
                <Pressable
                  onPress={() => addSet(ex.exerciseId)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`${ex.name}: Satz hinzufügen`}
                  style={styles.setAction}>
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>+ Satz</Text>
                </Pressable>
                {ex.sets.length > 0 ? (
                  <Pressable
                    onPress={() => removeSet(ex.exerciseId, ex.sets[ex.sets.length - 1].key)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`${ex.name}: letzten Satz entfernen`}
                    style={styles.setAction}>
                    <Text style={{ color: colors.textMuted, fontWeight: '600' }}>− Satz</Text>
                  </Pressable>
                ) : null}
              </View>
            </Card>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.md, paddingBottom: spacing.xl * 2, gap: spacing.md },
  headerButton: { paddingHorizontal: spacing.sm },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  timer: { fontSize: 32, fontWeight: '700', fontVariant: ['tabular-nums'] },
  exercise: { gap: spacing.sm },
  name: { fontSize: 18, fontWeight: '700' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  colLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  colIndex: { width: 28, alignItems: 'center' },
  colFlex: { flex: 1 },
  colCheck: { width: 44 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 4 },
  index: { fontSize: 16, fontWeight: '600' },
  check: { width: 44, height: 44, borderRadius: radius.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  setActions: { flexDirection: 'row', gap: spacing.lg },
  setAction: { paddingVertical: spacing.xs },
});
