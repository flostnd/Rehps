import { Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { getWorkout } from '@/data/mock';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const workout = getWorkout(id);

  if (!workout) {
    return (
      <Screen title="Nicht gefunden">
        <Text style={{ color: colors.textMuted }}>Dieses Workout existiert nicht.</Text>
      </Screen>
    );
  }

  return (
    <Screen title={workout.name} subtitle={workout.description}>
      <Stack.Screen options={{ title: workout.name }} />

      {workout.exercises.map(({ exercise, sets }) => (
        <Card key={exercise.id}>
          <Text style={[styles.name, { color: colors.text }]}>{exercise.name}</Text>
          {sets.map((set, i) => (
            <Text key={i} style={{ color: colors.textMuted }}>
              Satz {i + 1}: {set.reps} Wdh.{set.weightKg ? ` · ${set.weightKg} kg` : ''}
            </Text>
          ))}
        </Card>
      ))}

      {/* TODO: Workout-Session-Flow (Timer, Sätze abhaken, speichern) */}
      <Pressable style={[styles.button, { backgroundColor: colors.primary }]}>
        <Text style={styles.buttonText}>Workout starten</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 17, fontWeight: '600' },
  button: { padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
