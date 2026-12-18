export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'full_body';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
}

export interface WorkoutSet {
  reps: number;
  weightKg?: number;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  name: string;
  description?: string;
  durationMin: number;
  exercises: WorkoutExercise[];
}

export interface CompletedWorkout {
  id: string;
  workoutId: string;
  completedAt: string;
  durationMin: number;
  calories: number;
}

export interface UserProfile {
  name: string;
  weeklyGoal: number;
  weightKg?: number;
  heightCm?: number;
}
