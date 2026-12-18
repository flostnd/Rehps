import type { SessionExercise, SessionInput, WorkoutExercise, WorkoutInput } from '@/types/fitness';
import { newId } from '@/utils/id';

export function withWorkoutExerciseIds(exercises: WorkoutInput['exercises']): WorkoutExercise[] {
  return exercises.map((ex) => ({
    id: ex.id ?? newId(),
    name: ex.name,
    muscleGroup: ex.muscleGroup,
    sets: ex.sets.map((s) => ({ id: s.id ?? newId(), reps: s.reps, weightKg: s.weightKg })),
  }));
}

export function withSessionExerciseIds(exercises: SessionInput['exercises']): SessionExercise[] {
  return exercises.map((ex) => ({
    id: newId(),
    exerciseId: ex.exerciseId,
    name: ex.name,
    muscleGroup: ex.muscleGroup,
    sets: ex.sets.map((s) => ({ id: newId(), reps: s.reps, weightKg: s.weightKg })),
  }));
}

export function sessionDurationMin(input: Pick<SessionInput, 'startedAt' | 'finishedAt'>): number {
  const durationMs = new Date(input.finishedAt).getTime() - new Date(input.startedAt).getTime();
  return Math.max(1, Math.round(durationMs / 60000));
}
