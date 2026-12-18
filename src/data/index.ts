import { LocalPersonalDataRepository } from '@/data/repositories/local-personal-data-repository';
import { LocalSessionRepository } from '@/data/repositories/local-session-repository';
import { LocalWorkoutRepository } from '@/data/repositories/local-workout-repository';
import type { PersonalDataRepository, SessionRepository, WorkoutRepository } from '@/data/repositories/types';

// Einziger Austauschpunkt: hier später z. B. Supabase-/API-Implementierungen einsetzen.
export const workoutRepository: WorkoutRepository = new LocalWorkoutRepository();
export const sessionRepository: SessionRepository = new LocalSessionRepository();
export const personalDataRepository: PersonalDataRepository = new LocalPersonalDataRepository();

export type { PersonalDataRepository, SessionRepository, WorkoutRepository } from '@/data/repositories/types';
export { NotFoundError } from '@/data/repositories/types';
