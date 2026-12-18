import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { usePersonalData } from '@/context/personal-data';
import { profile } from '@/data/seed';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';
import { ageFrom, formatDate, fromISODate } from '@/utils/date';

export default function ProfileScreen() {
  const colors = useThemeColors();
  const { data, clear } = usePersonalData();
  const birth = data ? fromISODate(data.birthDate) : null;

  const personalRows: [string, string][] = [
    ['Name', data?.name ?? '–'],
    ['E-Mail', data?.email ?? '–'],
    ['Geburtsdatum', birth ? formatDate(birth) : '–'],
    ['Alter', birth ? `${ageFrom(birth)} Jahre` : '–'],
  ];

  const trainingRows: [string, string][] = [
    ['Wochenziel', `${profile.weeklyGoal} Workouts`],
    ['Gewicht', profile.weightKg ? `${profile.weightKg} kg` : '–'],
    ['Größe', profile.heightCm ? `${profile.heightCm} cm` : '–'],
  ];

  const confirmClear = () => {
    Alert.alert('Daten löschen?', 'Deine gespeicherten Angaben werden gelöscht.', [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Löschen', style: 'destructive', onPress: () => void clear().catch(() => Alert.alert('Löschen fehlgeschlagen', 'Bitte versuche es erneut.')) },
    ]);
  };

  const renderRows = (rows: [string, string][]) =>
    rows.map(([label, value]) => (
      <View key={label} style={styles.row}>
        <Text style={{ color: colors.textMuted }}>{label}</Text>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      </View>
    ));

  return (
    <Screen>
      <Text style={[styles.section, { color: colors.text }]}>Persönliche Daten</Text>
      <Card>{renderRows(personalRows)}</Card>

      <Text style={[styles.section, { color: colors.text }]}>Training</Text>
      <Card>{renderRows(trainingRows)}</Card>

      <Pressable
        onPress={confirmClear}
        accessibilityRole="button"
        style={[styles.button, { borderColor: colors.primary }]}>
        <Text style={[styles.buttonText, { color: colors.primary }]}>Daten löschen</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 17, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: spacing.md },
  value: { fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  button: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
