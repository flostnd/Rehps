import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useThemeColors } from '@/hooks/use-theme-colors';
import { spacing } from '@/theme/colors';

type Props = PropsWithChildren<{ title?: string; subtitle?: string }>;

export function Screen({ title, subtitle, children }: Props) {
  const colors = useThemeColors();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
      {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 15, marginTop: -spacing.sm },
});
