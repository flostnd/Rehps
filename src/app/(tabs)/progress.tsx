import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { useSessions } from '@/context/sessions';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { spacing } from '@/theme/colors';
import { formatNumber, pluralize } from '@/utils/format';
import { sessionSetCount, sessionVolumeKg } from '@/utils/session';

const dateFormat = new Intl.DateTimeFormat('de-AT', { weekday: 'short', day: '2-digit', month: '2-digit' });

export default function ProgressScreen() {
  const colors = useThemeColors();
  const { sessions, remove } = useSessions();
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMin, 0);

  return (
    <Screen>
      <View style={styles.row}>
        <StatTile label="Trainings" value={sessions.length} />
        <StatTile label="Trainingszeit" value={totalMinutes} unit="min" />
      </View>

      <Text style={[styles.section, { color: colors.text }]}>Verlauf</Text>
      {sessions.length === 0 ? (
        <Text style={{ color: colors.textMuted }}>
          Noch keine Trainings. Starte ein Workout, dann erscheint es hier.
        </Text>
      ) : null}
      {sessions.map((session) => {
        const volume = sessionVolumeKg(session);
        return (
          <Pressable
            key={session.id}
            accessibilityHint="Lange drücken, um das Training zu löschen"
            onLongPress={() =>
              Alert.alert('Training löschen?', `„${session.workoutName}“ wird aus dem Verlauf entfernt.`, [
                { text: 'Abbrechen', style: 'cancel' },
                { text: 'Löschen', style: 'destructive', onPress: () => void remove(session.id).catch(() => Alert.alert('Löschen fehlgeschlagen', 'Bitte versuche es erneut.')) },
              ])
            }>
            <Card>
              <Text style={[styles.name, { color: colors.text }]}>{session.workoutName}</Text>
              <Text style={{ color: colors.textMuted }}>
                {dateFormat.format(new Date(session.finishedAt))} · {session.durationMin} min ·{' '}
                {pluralize(sessionSetCount(session), 'Satz', 'Sätze')}
                {volume > 0 ? ` · ${formatNumber(volume)} kg bewegt` : ''}
              </Text>
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  section: { fontSize: 17, fontWeight: '600' },
  name: { fontSize: 16, fontWeight: '600' },
});
