import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState, type ComponentProps } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { DateField } from '@/components/date-field';
import { TextField } from '@/components/text-field';
import { usePersonalData } from '@/context/personal-data';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { radius, spacing } from '@/theme/colors';
import { toISODate } from '@/utils/date';

const features: { icon: ComponentProps<typeof Ionicons>['name']; title: string; text: string }[] = [
  { icon: 'barbell-outline', title: 'Workouts', text: 'Wähle Trainingspläne und sieh alle Übungen und Sätze auf einen Blick.' },
  { icon: 'stats-chart-outline', title: 'Fortschritt', text: 'Behalte Trainingszeit, Kalorien und dein Wochenziel im Blick.' },
  { icon: 'lock-closed-outline', title: 'Nur für dich', text: 'Deine Angaben werden in deinem Konto gespeichert und sind nur für dich sichtbar.' },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<'name' | 'email' | 'birthDate', string>>;

export default function WelcomeScreen() {
  const colors = useThemeColors();
  const { save } = usePersonalData();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);

  const clearError = (field: keyof Errors) => setErrors((e) => ({ ...e, [field]: undefined }));

  const validate = (): Errors => {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Bitte gib deinen Namen ein.';
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
    if (!birthDate) next.birthDate = 'Bitte wähle dein Geburtsdatum.';
    else if (birthDate > new Date()) next.birthDate = 'Das Geburtsdatum darf nicht in der Zukunft liegen.';
    return next;
  };

  const submit = async () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0 || !birthDate) return;

    setSaving(true);
    try {
      await save({ name: name.trim(), email: email.trim().toLowerCase(), birthDate: toISODate(birthDate) });
    } catch {
      Alert.alert('Speichern fehlgeschlagen', 'Bitte versuche es erneut.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="fitness" size={36} color="#FFFFFF" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Willkommen bei Rehps</Text>
          <Text style={[styles.lead, { color: colors.textMuted }]}>
            Dein persönlicher Trainingsbegleiter. Bevor es losgeht, erzähl uns kurz etwas über dich.
          </Text>

          <View style={styles.features}>
            {features.map((f) => (
              <View key={f.title} style={styles.feature}>
                <Ionicons name={f.icon} size={24} color={colors.primary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                <View style={styles.flex}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>{f.title}</Text>
                  <Text style={{ color: colors.textMuted }}>{f.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <Card style={styles.form}>
            <TextField
              label="Name"
              placeholder="Max Mustermann"
              value={name}
              onChangeText={(v) => {
                setName(v);
                clearError('name');
              }}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
              error={errors.name}
            />
            <TextField
              label="E-Mail"
              placeholder="max@beispiel.at"
              value={email}
              ref={emailRef}
              onChangeText={(v) => {
                setEmail(v);
                clearError('email');
              }}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              error={errors.email}
            />
            <DateField
              label="Geburtsdatum"
              placeholder="Datum wählen"
              value={birthDate}
              onChange={(d) => {
                setBirthDate(d);
                clearError('birthDate');
              }}
              maximumDate={new Date()}
              initialPickerDate={new Date(2000, 0, 1)}
              error={errors.birthDate}
            />
          </Card>

          <Pressable
            onPress={submit}
            disabled={saving}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, { backgroundColor: colors.primary, opacity: pressed || saving ? 0.7 : 1 }]}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Los geht’s</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  title: { fontSize: 30, fontWeight: '800' },
  lead: { fontSize: 16, lineHeight: 22 },
  features: { gap: spacing.md, marginVertical: spacing.sm },
  feature: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  featureTitle: { fontSize: 16, fontWeight: '600' },
  form: { gap: spacing.md },
  button: { padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
});
