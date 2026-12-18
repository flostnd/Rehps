import type { MuscleGroup, Workout, WorkoutInput } from '@/types/fitness';
import { newId } from '@/utils/id';

/** Formularzustand: Zahlen bleiben Strings, bis validiert wird. `key` ist der React-Key, `id` die gespeicherte ID. */
export interface SetDraft {
  key: string;
  id?: string;
  reps: string;
  weightKg: string;
}

export interface ExerciseDraft {
  key: string;
  id?: string;
  name: string;
  muscleGroup: MuscleGroup;
  sets: SetDraft[];
}

export interface WorkoutDraft {
  name: string;
  description: string;
  durationMin: string;
  exercises: ExerciseDraft[];
}

export type DraftErrors = Record<string, string>;

export function emptySet(previous?: SetDraft): SetDraft {
  return { key: newId(), reps: previous?.reps ?? '', weightKg: previous?.weightKg ?? '' };
}

export function emptyExercise(): ExerciseDraft {
  return { key: newId(), name: '', muscleGroup: 'full_body', sets: [emptySet()] };
}

export function emptyDraft(): WorkoutDraft {
  return { name: '', description: '', durationMin: '', exercises: [emptyExercise()] };
}

export function toDraft(workout: Workout): WorkoutDraft {
  return {
    name: workout.name,
    description: workout.description ?? '',
    durationMin: String(workout.durationMin),
    exercises: workout.exercises.map((ex) => ({
      key: ex.id,
      id: ex.id,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      sets: ex.sets.map((s) => ({
        key: s.id,
        id: s.id,
        reps: String(s.reps),
        weightKg: s.weightKg === undefined ? '' : String(s.weightKg).replace('.', ','),
      })),
    })),
  };
}

function parseNumber(value: string): number | null {
  const trimmed = value.trim().replace(',', '.');
  if (trimmed === '') return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : NaN;
}

export function validateDraft(draft: WorkoutDraft): { input: WorkoutInput | null; errors: DraftErrors } {
  const errors: DraftErrors = {};

  const name = draft.name.trim();
  if (!name) errors.name = 'Bitte gib einen Namen ein.';

  const duration = parseNumber(draft.durationMin);
  if (duration === null || Number.isNaN(duration) || duration <= 0 || !Number.isInteger(duration)) {
    errors.durationMin = 'Bitte gib eine Dauer in ganzen Minuten an.';
  }

  if (draft.exercises.length === 0) errors.exercises = 'Füge mindestens eine Übung hinzu.';

  const exercises: WorkoutInput['exercises'] = draft.exercises.map((ex) => {
    if (!ex.name.trim()) errors[`exercise.${ex.key}.name`] = 'Name der Übung fehlt.';
    if (ex.sets.length === 0) errors[`exercise.${ex.key}.sets`] = 'Mindestens ein Satz.';

    const sets = ex.sets.map((s) => {
      const reps = parseNumber(s.reps);
      const weight = parseNumber(s.weightKg);
      if (reps === null || Number.isNaN(reps) || reps <= 0 || !Number.isInteger(reps)) {
        errors[`set.${s.key}.reps`] = 'Wdh. ungültig';
      }
      if (weight !== null && (Number.isNaN(weight) || weight < 0)) {
        errors[`set.${s.key}.weightKg`] = 'Gewicht ungültig';
      }
      return { id: s.id, reps: reps ?? 0, weightKg: weight === null ? undefined : weight };
    });

    return { id: ex.id, name: ex.name.trim(), muscleGroup: ex.muscleGroup, sets };
  });

  if (Object.keys(errors).length > 0) return { input: null, errors };

  return {
    input: {
      name,
      description: draft.description.trim() || undefined,
      durationMin: duration as number,
      exercises,
    },
    errors,
  };
}
