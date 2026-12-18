import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { WorkoutForm } from '@/components/workout-form';
import { useWorkouts } from '@/context/workouts';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { spacing } from '@/theme/colors';
import { emptyDraft, toDraft, validateDraft, type DraftErrors, type WorkoutDraft } from '@/utils/workout-draft';

export default function WorkoutEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const colors = useThemeColors();
  const { getById, create, update } = useWorkouts();

  const existing = id ? getById(id) : undefined;
  const initial = useMemo(() => (existing ? toDraft(existing) : emptyDraft()), [existing]);

  const [draft, setDraft] = useState<WorkoutDraft>(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);

  const cancel = () => {
    if (!dirty) return router.back();
    Alert.alert('Änderungen verwerfen?', 'Deine Eingaben gehen verloren.', [
      { text: 'Weiter bearbeiten', style: 'cancel' },
      { text: 'Verwerfen', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const save = async () => {
    const { input, errors: found } = validateDraft(draft);
    setErrors(found);
    if (!input) return;

    setSaving(true);
    try {
      if (existing) await update(existing.id, input);
      else await create(input);
      router.back();
    } catch {
      Alert.alert('Speichern fehlgeschlagen', 'Bitte versuche es erneut.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (next: WorkoutDraft) => {
    setDraft(next);
    if (Object.keys(errors).length > 0) setErrors(validateDraft(next).errors);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: existing ? 'Workout bearbeiten' : 'Neues Workout',
          gestureEnabled: !dirty,
          headerLeft: () => (
            <Pressable onPress={cancel} hitSlop={8} accessibilityRole="button" style={styles.headerButton}>
              <Text style={{ color: colors.text, fontSize: 16 }}>Abbrechen</Text>
            </Pressable>
          ),
          headerRight: () =>
            saving ? (
              <ActivityIndicator color={colors.primary} style={styles.headerButton} />
            ) : (
              <Pressable onPress={save} hitSlop={8} accessibilityRole="button" style={styles.headerButton}>
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '700' }}>Sichern</Text>
              </Pressable>
            ),
        }}
      />
      <KeyboardAvoidingView
        style={[styles.flex, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        <ScrollView
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled">
          {Object.keys(errors).length > 0 ? (
            <Text style={{ color: colors.primary }}>Bitte korrigiere die markierten Felder.</Text>
          ) : null}
          <WorkoutForm draft={draft} errors={errors} onChange={handleChange} />
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xl * 2, gap: spacing.md },
  headerButton: { paddingHorizontal: spacing.sm },
});
