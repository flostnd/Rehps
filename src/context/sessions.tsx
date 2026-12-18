import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { sessionRepository } from '@/data';
import type { SessionInput, WorkoutExercise, WorkoutSession } from '@/types/fitness';
import { findLastPerformance, type LastPerformance } from '@/utils/session';

interface SessionsContextValue {
  sessions: WorkoutSession[];
  isLoading: boolean;
  create: (input: SessionInput) => Promise<WorkoutSession>;
  remove: (id: string) => Promise<void>;
  lastPerformance: (exercise: Pick<WorkoutExercise, 'id' | 'name'>) => LastPerformance | undefined;
  lastSessionFor: (workoutId: string) => WorkoutSession | undefined;
}

const SessionsContext = createContext<SessionsContextValue | null>(null);

export function SessionsProvider({ children }: PropsWithChildren) {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    sessionRepository
      .list()
      .then(setSessions)
      .finally(() => setIsLoading(false));
  }, []);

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
    () => ({ sessions, isLoading, create, remove, lastPerformance, lastSessionFor }),
    [sessions, isLoading, create, remove, lastPerformance, lastSessionFor],
  );

  return <SessionsContext.Provider value={value}>{children}</SessionsContext.Provider>;
}

export function useSessions(): SessionsContextValue {
  const ctx = useContext(SessionsContext);
  if (!ctx) throw new Error('useSessions must be used inside SessionsProvider');
  return ctx;
}
