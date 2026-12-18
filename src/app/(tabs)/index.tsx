import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { WorkoutCard } from '@/components/workout-card';
import { usePersonalData } from '@/context/personal-data';
import { history, profile, workouts } from '@/data/mock';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { spacing } from '@/theme/colors';

export default function TodayScreen() {
  const colors = useThemeColors();
  const { data } = usePersonalData();
  const firstName = data?.name.split(' ')[0] ?? profile.name;
  const doneThisWeek = history.length;
  const calories = history.reduce((sum, h) => sum + h.calories, 0);

  return (
    <Screen title={`Hallo, ${firstName}`} subtitle="Bereit für dein nächstes Training?">
      <View style={styles.row}>
        <StatTile label="Diese Woche" value={`${doneThisWeek}/${profile.weeklyGoal}`} unit="Workouts" />
        <StatTile label="Kalorien" value={calories} unit="kcal" />
      </View>

      <Card>
        <Text style={[styles.section, { color: colors.text }]}>Wochenziel</Text>
        <View style={[styles.track, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: colors.primary,
                width: `${Math.min(100, (doneThisWeek / profile.weeklyGoal) * 100)}%`,
              },
            ]}
          />
        </View>
      </Card>

      <Text style={[styles.section, { color: colors.text }]}>Empfohlen</Text>
      <WorkoutCard workout={workouts[0]} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  section: { fontSize: 17, fontWeight: '600' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%' },
});
