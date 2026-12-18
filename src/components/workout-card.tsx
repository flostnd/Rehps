import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import { useThemeColors } from '@/hooks/use-theme-colors';
import type { Workout } from '@/types/fitness';
import { pluralize } from '@/utils/format';

export function WorkoutCard({ workout }: { workout: Workout }) {
  const colors = useThemeColors();

  return (
    <Link href={{ pathname: '/workout/[id]', params: { id: workout.id } }} asChild>
      <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <Card>
          <Text style={[styles.name, { color: colors.text }]}>{workout.name}</Text>
          <Text style={{ color: colors.textMuted }}>
            {workout.durationMin} min · {pluralize(workout.exercises.length, 'Übung', 'Übungen')}
          </Text>
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 17, fontWeight: '600' },
});
