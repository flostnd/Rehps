import type { SessionSet, Workout, WorkoutExercise, WorkoutSession } from '@/types/fitness';
import { formatInputNumber, formatNumber } from '@/utils/format';
import { newId } from '@/utils/id';

export interface LastPerformance {
  date: string;
  sets: SessionSet[];
}

/** Sucht die zuletzt erfassten Sätze einer Übung; zuerst über die ID, sonst über den Namen. */
export function findLastPerformance(
  sessions: WorkoutSession[],
  exercise: Pick<WorkoutExercise, 'id' | 'name'>,
): LastPerformance | undefined {
  const name = exercise.name.trim().toLowerCase();
  let byName: LastPerformance | undefined;

  for (const session of sessions) {
    for (const ex of session.exercises) {
      if (ex.sets.length === 0) continue;
      if (ex.exerciseId === exercise.id) return { date: session.finishedAt, sets: ex.sets };
      if (!byName && ex.name.trim().toLowerCase() === name) byName = { date: session.finishedAt, sets: ex.sets };
    }
  }
  return byName;
}

export function formatSet(set: Pick<SessionSet, 'reps' | 'weightKg'>): string {
  return set.weightKg ? `${set.reps} × ${formatNumber(set.weightKg)} kg` : `${set.reps} Wdh.`;
}

export function sessionVolumeKg(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((s, set) => s + set.reps * (set.weightKg ?? 0), 0),
    0,
  );
}

export function sessionSetCount(session: WorkoutSession): number {
  return session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
}

export function startOfWeek(date = new Date()): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d;
}

export function sessionsThisWeek(sessions: WorkoutSession[], now = new Date()): WorkoutSession[] {
  const start = startOfWeek(now).getTime();
  return sessions.filter((s) => new Date(s.finishedAt).getTime() >= start);
}

/** Zustand eines Satzes während des Trainings; Zahlen als Strings, damit man auch tippen kann. */
export interface LiveSet {
  key: string;
  reps: string;
  weightKg: string;
  done: boolean;
}

export interface LiveExercise {
  exerciseId: string;
  name: string;
  muscleGroup: WorkoutExercise['muscleGroup'];
  sets: LiveSet[];
  lastDate?: string;
}

function toInput(value: number | undefined): string {
  return value === undefined ? '' : formatInputNumber(value);
}

export function buildLiveExercises(workout: Workout, sessions: WorkoutSession[]): LiveExercise[] {
  return workout.exercises.map((ex) => {
    const last = findLastPerformance(sessions, ex);
    const source = last?.sets ?? ex.sets;
    const sets: LiveSet[] =
      source.length > 0
        ? source.map((s) => ({ key: newId(), reps: String(s.reps), weightKg: toInput(s.weightKg), done: false }))
        : [{ key: newId(), reps: '', weightKg: '', done: false }];
    return { exerciseId: ex.id, name: ex.name, muscleGroup: ex.muscleGroup, sets, lastDate: last?.date };
  });
}

export function parseDecimal(value: string): number | undefined {
  const n = Number(value.trim().replace(',', '.'));
  return value.trim() === '' || !Number.isFinite(n) ? undefined : n;
}

export function step(value: string, delta: number): string {
  const next = Math.max(0, Math.round(((parseDecimal(value) ?? 0) + delta) * 100) / 100);
  return formatInputNumber(next);
}
