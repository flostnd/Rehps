import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { workoutRepository } from '@/data';
import type { Workout, WorkoutInput } from '@/types/fitness';

interface WorkoutsContextValue {
  workouts: Workout[];
  isLoading: boolean;
  getById: (id: string) => Workout | undefined;
  create: (input: WorkoutInput) => Promise<Workout>;
  update: (id: string, input: WorkoutInput) => Promise<Workout>;
  remove: (id: string) => Promise<void>;
}

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

export function WorkoutsProvider({ children }: PropsWithChildren) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    workoutRepository
      .list()
      .then(setWorkouts)
      .finally(() => setIsLoading(false));
  }, []);

  const getById = useCallback((id: string) => workouts.find((w) => w.id === id), [workouts]);

  const create = useCallback(async (input: WorkoutInput) => {
    const created = await workoutRepository.create(input);
    setWorkouts((prev) => [...prev, created]);
    return created;
  }, []);

  const update = useCallback(async (id: string, input: WorkoutInput) => {
    const updated = await workoutRepository.update(id, input);
    setWorkouts((prev) => prev.map((w) => (w.id === id ? updated : w)));
    return updated;
  }, []);

  const remove = useCallback(async (id: string) => {
    await workoutRepository.remove(id);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const value = useMemo(
    () => ({ workouts, isLoading, getById, create, update, remove }),
    [workouts, isLoading, getById, create, update, remove],
  );

  return <WorkoutsContext.Provider value={value}>{children}</WorkoutsContext.Provider>;
}

export function useWorkouts(): WorkoutsContextValue {
  const ctx = useContext(WorkoutsContext);
  if (!ctx) throw new Error('useWorkouts must be used inside WorkoutsProvider');
  return ctx;
}
