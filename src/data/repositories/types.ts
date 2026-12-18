import type { SessionInput, Workout, WorkoutInput, WorkoutSession } from '@/types/fitness';
import type { PersonalData } from '@/types/profile';

/**
 * Datenzugriff für die App. Screens und Provider kennen nur diese Interfaces,
 * damit der lokale Speicher später durch eine Datenbank/API ersetzt werden kann.
 */
export interface WorkoutRepository {
  list(): Promise<Workout[]>;
  get(id: string): Promise<Workout | null>;
  create(input: WorkoutInput): Promise<Workout>;
  update(id: string, input: WorkoutInput): Promise<Workout>;
  remove(id: string): Promise<void>;
}

export interface SessionRepository {
  /** Neueste zuerst. */
  list(): Promise<WorkoutSession[]>;
  create(input: SessionInput): Promise<WorkoutSession>;
  remove(id: string): Promise<void>;
}

export interface PersonalDataRepository {
  get(): Promise<PersonalData | null>;
  save(data: PersonalData): Promise<PersonalData>;
  clear(): Promise<void>;
}

export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} ${id} not found`);
    this.name = 'NotFoundError';
  }
}
