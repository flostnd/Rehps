import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import { useThemeColors } from '@/hooks/use-theme-colors';

type Props = { label: string; value: string | number; unit?: string };

export function StatTile({ label, value, unit }: Props) {
  const colors = useThemeColors();

  return (
    <Card style={styles.tile}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.text }]}>
        {value}
        {unit ? <Text style={[styles.unit, { color: colors.textMuted }]}> {unit}</Text> : null}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1 },
  label: { fontSize: 13 },
  value: { fontSize: 24, fontWeight: '700' },
  unit: { fontSize: 14, fontWeight: '400' },
});
