import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SessionRepository } from '@/data/repositories/types';
import type { SessionInput, WorkoutSession } from '@/types/fitness';
import { newId } from '@/utils/id';

const KEY = 'rehps.sessions.v1';

export class LocalSessionRepository implements SessionRepository {
  private async readAll(): Promise<WorkoutSession[]> {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as WorkoutSession[]) : [];
  }

  private async writeAll(sessions: WorkoutSession[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(sessions));
  }

  async list(): Promise<WorkoutSession[]> {
    const all = await this.readAll();
    return all.sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
  }

  async create(input: SessionInput): Promise<WorkoutSession> {
    const all = await this.readAll();
    const now = new Date().toISOString();
    const durationMs = new Date(input.finishedAt).getTime() - new Date(input.startedAt).getTime();
    const session: WorkoutSession = {
      id: newId(),
      createdAt: now,
      updatedAt: now,
      workoutId: input.workoutId,
      workoutName: input.workoutName,
      startedAt: input.startedAt,
      finishedAt: input.finishedAt,
      durationMin: Math.max(1, Math.round(durationMs / 60000)),
      exercises: input.exercises.map((ex) => ({
        id: newId(),
        exerciseId: ex.exerciseId,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets.map((s) => ({ id: newId(), reps: s.reps, weightKg: s.weightKg })),
      })),
    };
    await this.writeAll([...all, session]);
    return session;
  }

  async remove(id: string): Promise<void> {
    const all = await this.readAll();
    await this.writeAll(all.filter((s) => s.id !== id));
  }
}
