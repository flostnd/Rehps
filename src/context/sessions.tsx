import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { sessionRepository } from '@/data';
import type { SessionInput, WorkoutExercise, WorkoutSession } from '@/types/fitness';
import { findLastPerformance, type LastPerformance } from '@/utils/session';

interface SessionsContextValue {
  sessions: WorkoutSession[];
  isLoading: boolean;
  error: Error | null;
  reload: () => void;
  create: (input: SessionInput) => Promise<WorkoutSession>;
  remove: (id: string) => Promise<void>;
  lastPerformance: (exercise: Pick<WorkoutExercise, 'id' | 'name'>) => LastPerformance | undefined;
  lastSessionFor: (workoutId: string) => WorkoutSession | undefined;
}

const SessionsContext = createContext<SessionsContextValue | null>(null);

export function SessionsProvider({ children }: PropsWithChildren) {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(
    () =>
      sessionRepository
        .list()
        .then((result) => {
          setSessions(result);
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

  const create = useCallback(async (input: SessionInput) => {
    const created = await sessionRepository.create(input);
    setSessions((prev) => [created, ...prev]);
    return created;
  }, []);

  const remove = useCallback(async (id: string) => {
    await sessionRepository.remove(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const lastPerformance = useCallback(
    (exercise: Pick<WorkoutExercise, 'id' | 'name'>) => findLastPerformance(sessions, exercise),
    [sessions],
  );

  const lastSessionFor = useCallback(
    (workoutId: string) => sessions.find((s) => s.workoutId === workoutId),
    [sessions],
  );

  const value = useMemo(
    () => ({ sessions, isLoading, error, reload, create, remove, lastPerformance, lastSessionFor }),
    [sessions, isLoading, error, reload, create, remove, lastPerformance, lastSessionFor],
  );

  return <SessionsContext.Provider value={value}>{children}</SessionsContext.Provider>;
}

export function useSessions(): SessionsContextValue {
  const ctx = useContext(SessionsContext);
  if (!ctx) throw new Error('useSessions must be used inside SessionsProvider');
  return ctx;
}
