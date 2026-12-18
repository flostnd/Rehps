import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { profile } from '@/data/mock';
import { useThemeColors } from '@/hooks/use-theme-colors';

export default function ProfileScreen() {
  const colors = useThemeColors();

  const rows: [string, string][] = [
    ['Name', profile.name],
    ['Wochenziel', `${profile.weeklyGoal} Workouts`],
    ['Gewicht', profile.weightKg ? `${profile.weightKg} kg` : '–'],
    ['Größe', profile.heightCm ? `${profile.heightCm} cm` : '–'],
  ];

  return (
    <Screen>
      <Card>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={{ color: colors.textMuted }}>{label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  value: { fontWeight: '600' },
});
