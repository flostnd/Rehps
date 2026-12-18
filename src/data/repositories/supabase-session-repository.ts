import { sessionDurationMin, withSessionExerciseIds } from '@/data/repositories/materialize';
import type { SessionRepository } from '@/data/repositories/types';
import { ensureUserId, supabase } from '@/data/supabase/client';
import type { SessionExercise, SessionInput, WorkoutSession } from '@/types/fitness';

interface SessionRow {
  id: string;
  workout_id: string | null;
  workout_name: string;
  started_at: string;
  finished_at: string;
  duration_min: number;
  exercises: SessionExercise[];
  created_at: string;
  updated_at: string;
}

const COLUMNS = 'id, workout_id, workout_name, started_at, finished_at, duration_min, exercises, created_at, updated_at';

function toSession(row: SessionRow): WorkoutSession {
  return {
    id: row.id,
    // Ist das Workout gelöscht, bleibt das Training mit seinem Namen im Verlauf.
    workoutId: row.workout_id ?? '',
    workoutName: row.workout_name,
    startedAt: new Date(row.started_at).toISOString(),
    finishedAt: new Date(row.finished_at).toISOString(),
    durationMin: row.duration_min,
    exercises: row.exercises,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export class SupabaseSessionRepository implements SessionRepository {
  async list(): Promise<WorkoutSession[]> {
    await ensureUserId();
    const { data, error } = await supabase
      .from('sessions')
      .select(COLUMNS)
      .order('finished_at', { ascending: false })
      .returns<SessionRow[]>();
    if (error) throw error;
    return data.map(toSession);
  }

  async create(input: SessionInput): Promise<WorkoutSession> {
    await ensureUserId();
    const { data, error } = await supabase
      .from('sessions')
      .insert({
        workout_id: input.workoutId,
        workout_name: input.workoutName,
        started_at: input.startedAt,
        finished_at: input.finishedAt,
        duration_min: sessionDurationMin(input),
        exercises: withSessionExerciseIds(input.exercises),
      })
      .select(COLUMNS)
      .single<SessionRow>();
    if (error) throw error;
    return toSession(data);
  }

  async remove(id: string): Promise<void> {
    await ensureUserId();
    const { error } = await supabase.from('sessions').delete().eq('id', id);
    if (error) throw error;
  }
}
