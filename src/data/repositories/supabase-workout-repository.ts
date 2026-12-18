import { withWorkoutExerciseIds } from '@/data/repositories/materialize';
import { NotFoundError, type WorkoutRepository } from '@/data/repositories/types';
import { ensureUserId, supabase } from '@/data/supabase/client';
import type { Workout, WorkoutExercise, WorkoutInput } from '@/types/fitness';

interface WorkoutRow {
  id: string;
  name: string;
  description: string | null;
  duration_min: number;
  exercises: WorkoutExercise[];
  created_at: string;
  updated_at: string;
}

const COLUMNS = 'id, name, description, duration_min, exercises, created_at, updated_at';

function toWorkout(row: WorkoutRow): Workout {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    durationMin: row.duration_min,
    exercises: row.exercises,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function toRow(input: WorkoutInput) {
  return {
    name: input.name,
    description: input.description ?? null,
    duration_min: input.durationMin,
    exercises: withWorkoutExerciseIds(input.exercises),
  };
}

export class SupabaseWorkoutRepository implements WorkoutRepository {
  async list(): Promise<Workout[]> {
    await ensureUserId();
    const { data, error } = await supabase
      .from('workouts')
      .select(COLUMNS)
      .order('created_at')
      .returns<WorkoutRow[]>();
    if (error) throw error;
    return data.map(toWorkout);
  }

  async get(id: string): Promise<Workout | null> {
    await ensureUserId();
    const { data, error } = await supabase.from('workouts').select(COLUMNS).eq('id', id).maybeSingle<WorkoutRow>();
    if (error) throw error;
    return data ? toWorkout(data) : null;
  }

  async create(input: WorkoutInput): Promise<Workout> {
    await ensureUserId();
    const { data, error } = await supabase.from('workouts').insert(toRow(input)).select(COLUMNS).single<WorkoutRow>();
    if (error) throw error;
    return toWorkout(data);
  }

  async update(id: string, input: WorkoutInput): Promise<Workout> {
    await ensureUserId();
    const { data, error } = await supabase
      .from('workouts')
      .update(toRow(input))
      .eq('id', id)
      .select(COLUMNS)
      .maybeSingle<WorkoutRow>();
    if (error) throw error;
    if (!data) throw new NotFoundError('Workout', id);
    return toWorkout(data);
  }

  async remove(id: string): Promise<void> {
    await ensureUserId();
    const { error } = await supabase.from('workouts').delete().eq('id', id);
    if (error) throw error;
  }
}
