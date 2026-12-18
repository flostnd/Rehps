export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'full_body';

/** Gemeinsame Felder aller persistierten Datensätze (entspricht späteren DB-Spalten). */
export interface Entity {
  id: string;
  /** ISO-8601-Zeitstempel */
  createdAt: string;
  /** ISO-8601-Zeitstempel */
  updatedAt: string;
}

export interface WorkoutSet {
  id: string;
  reps: number;
  weightKg?: number;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  sets: WorkoutSet[];
}

export interface Workout extends Entity {
  name: string;
  description?: string;
  durationMin: number;
  exercises: WorkoutExercise[];
}

/** Eingabe für Anlegen/Ändern: verschachtelte IDs sind optional und werden bei Bedarf vergeben. */
export interface WorkoutInput {
  name: string;
  description?: string;
  durationMin: number;
  exercises: (Omit<WorkoutExercise, 'id' | 'sets'> & {
    id?: string;
    sets: (Omit<WorkoutSet, 'id'> & { id?: string })[];
  })[];
}

export interface SessionSet {
  id: string;
  reps: number;
  weightKg?: number;
}

export interface SessionExercise {
  id: string;
  /** Verweis auf `WorkoutExercise.id`, darüber werden die letzten Werte gefunden. */
  exerciseId: string;
  /** Momentaufnahme, damit der Verlauf auch nach Umbenennen/Löschen lesbar bleibt. */
  name: string;
  muscleGroup: MuscleGroup;
  sets: SessionSet[];
}

/** Ein durchgeführtes Training. Enthält nur abgehakte Sätze. */
export interface WorkoutSession extends Entity {
  workoutId: string;
  workoutName: string;
  startedAt: string;
  finishedAt: string;
  durationMin: number;
  exercises: SessionExercise[];
}

export interface SessionInput {
  workoutId: string;
  workoutName: string;
  startedAt: string;
  finishedAt: string;
  exercises: (Omit<SessionExercise, 'id' | 'sets'> & { sets: Omit<SessionSet, 'id'>[] })[];
}

export interface UserProfile {
  weeklyGoal: number;
  weightKg?: number;
  heightCm?: number;
}
