import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';

export function ConnectionError({ onRetry }: { onRetry: () => void }) {
  const colors = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Ionicons name="cloud-offline-outline" size={48} color={colors.textMuted} />
      <Text style={[styles.title, { color: colors.text }]}>Keine Verbindung</Text>
      <Text style={[styles.text, { color: colors.textMuted }]}>
        Deine Daten konnten nicht vom Server geladen werden. Prüfe die Verbindung und versuche es erneut.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [styles.button, { backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}>
        <Text style={styles.buttonText}>Erneut versuchen</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  title: { fontSize: 22, fontWeight: '700' },
  text: { fontSize: 15, textAlign: 'center' },
  button: { borderRadius: radius.md, paddingVertical: spacing.sm + 4, paddingHorizontal: spacing.lg },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
