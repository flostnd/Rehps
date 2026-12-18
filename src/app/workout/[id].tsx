import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { muscleGroupLabels } from '@/constants/muscle-groups';
import { useSessions } from '@/context/sessions';
import { useWorkouts } from '@/context/workouts';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';
import { formatDate } from '@/utils/date';
import { pluralize } from '@/utils/format';
import { formatSet } from '@/utils/session';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const { getById, remove } = useWorkouts();
  const { lastPerformance, lastSessionFor } = useSessions();
  const workout = getById(id);

  if (!workout) {
    return (
      <Screen title="Nicht gefunden">
        <Text style={{ color: colors.textMuted }}>Dieses Workout existiert nicht.</Text>
      </Screen>
    );
  }

  const lastSession = lastSessionFor(workout.id);

  const confirmDelete = () => {
    Alert.alert('Workout löschen?', `„${workout.name}“ wird dauerhaft entfernt.`, [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: async () => {
          // Erst zurück, damit dieser Screen nicht kurz „Nicht gefunden“ zeigt.
          router.back();
          try {
            await remove(workout.id);
          } catch {
            Alert.alert('Löschen fehlgeschlagen', 'Bitte versuche es erneut.');
          }
        },
      },
    ]);
  };

  return (
    <Screen title={workout.name} subtitle={workout.description}>
      <Stack.Screen
        options={{
          title: workout.name,
          headerRight: () => (
            <Pressable
              onPress={() => router.push({ pathname: '/workout-editor', params: { id: workout.id } })}
              hitSlop={8}
              accessibilityRole="button"
              style={styles.headerButton}>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Bearbeiten</Text>
            </Pressable>
          ),
        }}
      />

      <Text style={{ color: colors.textMuted }}>
        {workout.durationMin} min · {pluralize(workout.exercises.length, 'Übung', 'Übungen')}
        {lastSession ? ` · zuletzt am ${formatDate(new Date(lastSession.finishedAt))}` : ''}
      </Text>

      <Pressable
        onPress={() => router.push({ pathname: '/workout-session', params: { id: workout.id } })}
        accessibilityRole="button"
        style={[styles.button, { backgroundColor: colors.primary }]}>
        <Text style={styles.buttonText}>Workout starten</Text>
      </Pressable>

      {workout.exercises.map((exercise) => {
        const last = lastPerformance(exercise);
        const shown = last?.sets ?? exercise.sets;
        return (
          <Card key={exercise.id}>
            <Text style={[styles.name, { color: colors.text }]}>{exercise.name}</Text>
            <Text style={[styles.group, { color: colors.primary }]}>{muscleGroupLabels[exercise.muscleGroup]}</Text>
            <Text style={[styles.caption, { color: colors.textMuted }]}>
              {last ? `Zuletzt · ${formatDate(new Date(last.date))}` : 'Noch nicht trainiert · Startwerte'}
            </Text>
            <View style={styles.sets}>
              {shown.map((set, i) => (
                <View key={set.id} style={[styles.setChip, { borderColor: colors.border }]}>
                  <Text style={{ color: last ? colors.text : colors.textMuted, fontWeight: '600' }}>
                    {i + 1}. {formatSet(set)}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        );
      })}

      <Pressable onPress={confirmDelete} accessibilityRole="button" style={[styles.deleteButton, { borderColor: colors.primary }]}>
        <Text style={[styles.deleteText, { color: colors.primary }]}>Workout löschen</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 17, fontWeight: '600' },
  group: { fontSize: 13, fontWeight: '600' },
  caption: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginTop: spacing.xs },
  sets: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  setChip: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 6 },
  headerButton: { paddingHorizontal: spacing.sm },
  button: { padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  deleteButton: { padding: spacing.md, borderRadius: radius.md, alignItems: 'center', borderWidth: 1 },
  deleteText: { fontSize: 16, fontWeight: '600' },
});
