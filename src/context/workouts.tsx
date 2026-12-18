import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { workoutRepository } from '@/data';
import type { Workout, WorkoutInput } from '@/types/fitness';

interface WorkoutsContextValue {
  workouts: Workout[];
  isLoading: boolean;
  error: Error | null;
  reload: () => void;
  getById: (id: string) => Workout | undefined;
  create: (input: WorkoutInput) => Promise<Workout>;
  update: (id: string, input: WorkoutInput) => Promise<Workout>;
  remove: (id: string) => Promise<void>;
}

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

export function WorkoutsProvider({ children }: PropsWithChildren) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(
    () =>
      workoutRepository
        .list()
        .then((result) => {
          setWorkouts(result);
          setError(null);
        })
        .catch((e: unknown) => setError(e instanceof Error ? e : new Error(String(e))))
        .finally(() => setIsLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const reload = useCallback(() => {
    setIsLoading(true);
    void load();
  }, [load]);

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
    () => ({ workouts, isLoading, error, reload, getById, create, update, remove }),
    [workouts, isLoading, error, reload, getById, create, update, remove],
  );

  return <WorkoutsContext.Provider value={value}>{children}</WorkoutsContext.Provider>;
}

export function useWorkouts(): WorkoutsContextValue {
  const ctx = useContext(WorkoutsContext);
  if (!ctx) throw new Error('useWorkouts must be used inside WorkoutsProvider');
  return ctx;
}
