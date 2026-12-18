import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { WorkoutCard } from '@/components/workout-card';
import { useWorkouts } from '@/context/workouts';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';

export default function WorkoutsScreen() {
  const colors = useThemeColors();
  const { workouts } = useWorkouts();

  if (workouts.length === 0) {
    return (
      <Screen>
        <Card style={styles.empty}>
          <Ionicons name="barbell-outline" size={40} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Noch keine Workouts</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Lege dein erstes Workout mit Übungen und Sätzen an.
          </Text>
          <Pressable
            onPress={() => router.push('/workout-editor')}
            accessibilityRole="button"
            style={[styles.button, { backgroundColor: colors.primary }]}>
            <Text style={styles.buttonText}>Workout erstellen</Text>
          </Pressable>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      {workouts.map((workout) => (
        <WorkoutCard key={workout.id} workout={workout} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyText: { textAlign: 'center' },
  button: { marginTop: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: 12, borderRadius: radius.md },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
