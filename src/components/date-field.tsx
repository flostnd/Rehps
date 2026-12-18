import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';
import { formatDate } from '@/utils/date';

type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  placeholder?: string;
  error?: string;
  maximumDate?: Date;
  /** Startwert im Picker, solange noch nichts gewählt wurde. */
  initialPickerDate?: Date;
};

export function DateField({ label, value, onChange, placeholder, error, maximumDate, initialPickerDate }: Props) {
  const colors = useThemeColors();
  const scheme = useColorScheme();
  const [iosOpen, setIosOpen] = useState(false);
  const pickerValue = value ?? initialPickerDate ?? new Date();

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === 'set' && date) onChange(date);
  };

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: pickerValue, mode: 'date', maximumDate, onChange: handleChange });
    } else {
      if (!value) onChange(pickerValue);
      setIosOpen((o) => !o);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : placeholder ?? 'nicht gewählt'}`}
        style={[
          styles.field,
          { backgroundColor: colors.surface, borderColor: error ? colors.primary : colors.border },
        ]}>
        <Text style={[styles.value, { color: value ? colors.text : colors.textMuted }]}>
          {value ? formatDate(value) : placeholder}
        </Text>
      </Pressable>
      {Platform.OS === 'ios' && iosOpen ? (
        <DateTimePicker
          value={pickerValue}
          mode="date"
          display="spinner"
          locale="de-AT"
          maximumDate={maximumDate}
          themeVariant={scheme === 'dark' ? 'dark' : 'light'}
          onChange={handleChange}
        />
      ) : null}
      {error ? <Text style={[styles.error, { color: colors.primary }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontSize: 13, fontWeight: '500' },
  field: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 12 },
  value: { fontSize: 16 },
  error: { fontSize: 13 },
});
