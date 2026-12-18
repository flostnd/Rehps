import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PersonalDataRepository } from '@/data/repositories/types';
import type { PersonalData } from '@/types/profile';

const KEY = 'rehps.personalData.v1';

export class LocalPersonalDataRepository implements PersonalDataRepository {
  async get(): Promise<PersonalData | null> {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as PersonalData;
    } catch {
      await AsyncStorage.removeItem(KEY);
      return null;
    }
  }

  async save(data: PersonalData): Promise<PersonalData> {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
    return data;
  }

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(KEY);
  }
}
