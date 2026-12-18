import { LocalPersonalDataRepository } from '@/data/repositories/local-personal-data-repository';
import { LocalSessionRepository } from '@/data/repositories/local-session-repository';
import { LocalWorkoutRepository } from '@/data/repositories/local-workout-repository';
import { SupabasePersonalDataRepository } from '@/data/repositories/supabase-personal-data-repository';
import { SupabaseSessionRepository } from '@/data/repositories/supabase-session-repository';
import { SupabaseWorkoutRepository } from '@/data/repositories/supabase-workout-repository';
import type { PersonalDataRepository, SessionRepository, WorkoutRepository } from '@/data/repositories/types';
import { isSupabaseConfigured } from '@/data/supabase/client';

// Ohne EXPO_PUBLIC_SUPABASE_* (siehe .env.example) läuft die App weiter rein lokal.
export const workoutRepository: WorkoutRepository = isSupabaseConfigured
  ? new SupabaseWorkoutRepository()
  : new LocalWorkoutRepository();
export const sessionRepository: SessionRepository = isSupabaseConfigured
  ? new SupabaseSessionRepository()
  : new LocalSessionRepository();
export const personalDataRepository: PersonalDataRepository = isSupabaseConfigured
  ? new SupabasePersonalDataRepository()
  : new LocalPersonalDataRepository();

export type { PersonalDataRepository, SessionRepository, WorkoutRepository } from '@/data/repositories/types';
export { NotFoundError } from '@/data/repositories/types';
