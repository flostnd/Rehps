import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { getWorkout, history } from '@/data/mock';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { spacing } from '@/theme/colors';

const dateFormat = new Intl.DateTimeFormat('de-AT', { weekday: 'short', day: '2-digit', month: '2-digit' });

export default function ProgressScreen() {
  const colors = useThemeColors();
  const totalMinutes = history.reduce((sum, h) => sum + h.durationMin, 0);

  return (
    <Screen>
      <View style={styles.row}>
        <StatTile label="Workouts" value={history.length} />
        <StatTile label="Trainingszeit" value={totalMinutes} unit="min" />
      </View>

      <Text style={[styles.section, { color: colors.text }]}>Verlauf</Text>
      {history.map((entry) => (
        <Card key={entry.id}>
          <Text style={[styles.name, { color: colors.text }]}>
            {getWorkout(entry.workoutId)?.name ?? 'Workout'}
          </Text>
          <Text style={{ color: colors.textMuted }}>
            {dateFormat.format(new Date(entry.completedAt))} · {entry.durationMin} min · {entry.calories} kcal
          </Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  section: { fontSize: 17, fontWeight: '600' },
  name: { fontSize: 16, fontWeight: '600' },
});
