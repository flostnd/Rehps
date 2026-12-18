import type { PersonalDataRepository } from '@/data/repositories/types';
import { ensureUserId, supabase } from '@/data/supabase/client';
import type { PersonalData } from '@/types/profile';

interface ProfileRow {
  name: string;
  email: string;
  birth_date: string;
}

export class SupabasePersonalDataRepository implements PersonalDataRepository {
  async get(): Promise<PersonalData | null> {
    await ensureUserId();
    const { data, error } = await supabase.from('profiles').select('name, email, birth_date').maybeSingle<ProfileRow>();
    if (error) throw error;
    return data ? { name: data.name, email: data.email, birthDate: data.birth_date } : null;
  }

  async save(data: PersonalData): Promise<PersonalData> {
    const userId = await ensureUserId();
    const { error } = await supabase
      .from('profiles')
      .upsert({ user_id: userId, name: data.name, email: data.email, birth_date: data.birthDate });
    if (error) throw error;
    return data;
  }

  async clear(): Promise<void> {
    const userId = await ensureUserId();
    const { error } = await supabase.from('profiles').delete().eq('user_id', userId);
    if (error) throw error;
  }
}
