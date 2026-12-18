import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius } from '@/theme/colors';
import { step } from '@/utils/session';

type Props = {
  value: string;
  onChange: (value: string) => void;
  increment: number;
  label: string;
  placeholder?: string;
  decimal?: boolean;
  muted?: boolean;
};

export function Stepper({ value, onChange, increment, label, placeholder, decimal, muted }: Props) {
  const colors = useThemeColors();

  return (
    <View style={[styles.wrapper, { borderColor: colors.border, backgroundColor: colors.background }]}>
      <Pressable
        onPress={() => onChange(step(value, -increment))}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={`${label} verringern`}
        style={styles.button}>
        <Ionicons name="remove" size={18} color={colors.text} />
      </Pressable>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
        selectTextOnFocus
        accessibilityLabel={label}
        style={[styles.input, { color: muted ? colors.textMuted : colors.text }]}
      />
      <Pressable
        onPress={() => onChange(step(value, increment))}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={`${label} erhöhen`}
        style={styles.button}>
        <Ionicons name="add" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    height: 44,
  },
  button: { width: 34, height: '100%', alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', paddingVertical: 0 },
});
