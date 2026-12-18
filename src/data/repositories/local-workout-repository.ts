import AsyncStorage from '@react-native-async-storage/async-storage';

import { NotFoundError, type WorkoutRepository } from '@/data/repositories/types';
import { seedWorkouts } from '@/data/seed';
import type { Workout, WorkoutInput } from '@/types/fitness';
import { newId } from '@/utils/id';

const KEY = 'rehps.workouts.v1';

function materialize(input: WorkoutInput, meta: Pick<Workout, 'id' | 'createdAt' | 'updatedAt'>): Workout {
  return {
    ...meta,
    name: input.name,
    description: input.description,
    durationMin: input.durationMin,
    exercises: input.exercises.map((ex) => ({
      id: ex.id ?? newId(),
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      sets: ex.sets.map((s) => ({ id: s.id ?? newId(), reps: s.reps, weightKg: s.weightKg })),
    })),
  };
}

export class LocalWorkoutRepository implements WorkoutRepository {
  private async readAll(): Promise<Workout[]> {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) {
      const now = new Date().toISOString();
      const seeded = seedWorkouts.map(({ id, ...input }) => materialize(input, { id, createdAt: now, updatedAt: now }));
      await this.writeAll(seeded);
      return seeded;
    }
    return JSON.parse(raw) as Workout[];
  }

  private async writeAll(workouts: Workout[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(workouts));
  }

  async list(): Promise<Workout[]> {
    return this.readAll();
  }

  async get(id: string): Promise<Workout | null> {
    const all = await this.readAll();
    return all.find((w) => w.id === id) ?? null;
  }

  async create(input: WorkoutInput): Promise<Workout> {
    const all = await this.readAll();
    const now = new Date().toISOString();
    const workout = materialize(input, { id: newId(), createdAt: now, updatedAt: now });
    await this.writeAll([...all, workout]);
    return workout;
  }

  async update(id: string, input: WorkoutInput): Promise<Workout> {
    const all = await this.readAll();
    const existing = all.find((w) => w.id === id);
    if (!existing) throw new NotFoundError('Workout', id);
    const updated = materialize(input, { id, createdAt: existing.createdAt, updatedAt: new Date().toISOString() });
    await this.writeAll(all.map((w) => (w.id === id ? updated : w)));
    return updated;
  }

  async remove(id: string): Promise<void> {
    const all = await this.readAll();
    await this.writeAll(all.filter((w) => w.id !== id));
  }
}
