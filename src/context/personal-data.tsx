import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { personalDataRepository } from '@/data';
import type { PersonalData } from '@/types/profile';

interface PersonalDataContextValue {
  data: PersonalData | null;
  isLoading: boolean;
  save: (data: PersonalData) => Promise<void>;
  clear: () => Promise<void>;
}

const PersonalDataContext = createContext<PersonalDataContextValue | null>(null);

export function PersonalDataProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<PersonalData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    personalDataRepository
      .get()
      .then(setData)
      .finally(() => setIsLoading(false));
  }, []);

  const save = useCallback(async (next: PersonalData) => {
    setData(await personalDataRepository.save(next));
  }, []);

  const clear = useCallback(async () => {
    await personalDataRepository.clear();
    setData(null);
  }, []);

  const value = useMemo(() => ({ data, isLoading, save, clear }), [data, isLoading, save, clear]);

  return <PersonalDataContext.Provider value={value}>{children}</PersonalDataContext.Provider>;
}

export function usePersonalData(): PersonalDataContextValue {
  const ctx = useContext(PersonalDataContext);
  if (!ctx) throw new Error('usePersonalData must be used inside PersonalDataProvider');
  return ctx;
}
