import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PersonalData } from '@/types/profile';

const KEY = 'rehps.personalData.v1';

export async function loadPersonalData(): Promise<PersonalData | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersonalData;
  } catch {
    await AsyncStorage.removeItem(KEY);
    return null;
  }
}

export async function savePersonalData(data: PersonalData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function clearPersonalData(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
