import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { WorkoutCard } from '@/components/workout-card';
import { usePersonalData } from '@/context/personal-data';
import { useSessions } from '@/context/sessions';
import { useWorkouts } from '@/context/workouts';
import { profile } from '@/data/seed';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { spacing } from '@/theme/colors';
import { sessionsThisWeek } from '@/utils/session';

export default function TodayScreen() {
  const colors = useThemeColors();
  const { data } = usePersonalData();
  const { workouts } = useWorkouts();
  const { sessions, lastSessionFor } = useSessions();
  const firstName = data?.name.split(' ')[0] ?? '';
  const thisWeek = sessionsThisWeek(sessions);
  const minutesThisWeek = thisWeek.reduce((sum, s) => sum + s.durationMin, 0);

  // Am längsten nicht trainiertes Workout zuerst; nie trainierte vor allen anderen.
  const recommended = [...workouts].sort(
    (a, b) => (lastSessionFor(a.id)?.finishedAt ?? '').localeCompare(lastSessionFor(b.id)?.finishedAt ?? ''),
  )[0];

  return (
    <Screen title={firstName ? `Hallo, ${firstName}` : 'Hallo!'} subtitle="Bereit für dein nächstes Training?">
      <View style={styles.row}>
        <StatTile label="Diese Woche" value={`${thisWeek.length}/${profile.weeklyGoal}`} unit="Trainings" />
        <StatTile label="Trainingszeit" value={minutesThisWeek} unit="min" />
      </View>

      <Card>
        <Text style={[styles.section, { color: colors.text }]}>Wochenziel</Text>
        <View style={[styles.track, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: colors.primary,
                width: `${Math.min(100, (thisWeek.length / profile.weeklyGoal) * 100)}%`,
              },
            ]}
          />
        </View>
      </Card>

      <Text style={[styles.section, { color: colors.text }]}>Empfohlen</Text>
      {recommended ? (
        <WorkoutCard workout={recommended} />
      ) : (
        <Text style={{ color: colors.textMuted }}>Lege im Tab „Workouts“ dein erstes Workout an.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  section: { fontSize: 17, fontWeight: '600' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%' },
});
