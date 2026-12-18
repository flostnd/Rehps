import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';

import { withWorkoutExerciseIds } from '@/data/repositories/materialize';
import { seedWorkouts } from '@/data/seed';
import type { Workout, WorkoutSession } from '@/types/fitness';
import type { PersonalData } from '@/types/profile';

const BOOTSTRAPPED_KEY = 'rehps.supabase.bootstrappedUser';
const LOCAL_WORKOUTS_KEY = 'rehps.workouts.v1';
const LOCAL_SESSIONS_KEY = 'rehps.sessions.v1';
const LOCAL_PERSONAL_DATA_KEY = 'rehps.personalData.v1';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Deterministisch, damit ein abgebrochener Import beim nächsten Start dieselben IDs erzeugt
// und die Upserts keine Duplikate anlegen.
async function toUuid(userId: string, id: string): Promise<string> {
  if (UUID.test(id)) return id;
  const hex = await digestStringAsync(CryptoDigestAlgorithm.SHA256, `${userId}:${id}`);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Einmal pro neuem Benutzer: übernimmt die bisher lokal gespeicherten Daten
 * oder legt die Startworkouts an, wenn es keine gibt.
 */
export async function bootstrapUser(client: SupabaseClient, userId: string): Promise<void> {
  if ((await AsyncStorage.getItem(BOOTSTRAPPED_KEY)) === userId) return;

  const [[, rawWorkouts], [, rawSessions], [, rawPersonalData]] = await AsyncStorage.multiGet([
    LOCAL_WORKOUTS_KEY,
    LOCAL_SESSIONS_KEY,
    LOCAL_PERSONAL_DATA_KEY,
  ]);

  const now = new Date().toISOString();
  const workouts: Workout[] =
    parse<Workout[]>(rawWorkouts) ??
    seedWorkouts.map(({ id, ...input }) => ({
      ...input,
      id,
      exercises: withWorkoutExerciseIds(input.exercises),
      createdAt: now,
      updatedAt: now,
    }));
  const sessions = parse<WorkoutSession[]>(rawSessions) ?? [];
  const personalData = parse<PersonalData>(rawPersonalData);

  const workoutIds = new Map<string, string>();
  for (const w of workouts) workoutIds.set(w.id, await toUuid(userId, w.id));

  if (workouts.length > 0) {
    const { error } = await client.from('workouts').upsert(
      workouts.map((w) => ({
        id: workoutIds.get(w.id),
        name: w.name,
        description: w.description ?? null,
        duration_min: w.durationMin,
        exercises: w.exercises,
        created_at: w.createdAt,
        updated_at: w.updatedAt,
      })),
      { onConflict: 'id', ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  if (sessions.length > 0) {
    const rows = await Promise.all(
      sessions.map(async (s) => ({
        id: await toUuid(userId, s.id),
        workout_id: workoutIds.get(s.workoutId) ?? null,
        workout_name: s.workoutName,
        started_at: s.startedAt,
        finished_at: s.finishedAt,
        duration_min: s.durationMin,
        exercises: s.exercises,
        created_at: s.createdAt,
        updated_at: s.updatedAt,
      })),
    );
    const { error } = await client.from('sessions').upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw error;
  }

  if (personalData) {
    const { error } = await client.from('profiles').upsert(
      { user_id: userId, name: personalData.name, email: personalData.email, birth_date: personalData.birthDate },
      { onConflict: 'user_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  await AsyncStorage.setItem(BOOTSTRAPPED_KEY, userId);
  await AsyncStorage.multiRemove([LOCAL_WORKOUTS_KEY, LOCAL_SESSIONS_KEY, LOCAL_PERSONAL_DATA_KEY]);
}
