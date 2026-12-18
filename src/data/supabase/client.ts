import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { bootstrapUser } from '@/data/supabase/bootstrap';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = !!url && !!key;

export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

if (isSupabaseConfigured) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

let userIdPromise: Promise<string> | null = null;

/** Meldet das Gerät bei Bedarf anonym an; alle Repositories warten darauf. */
export function ensureUserId(): Promise<string> {
  userIdPromise ??= signIn().catch((error: unknown) => {
    userIdPromise = null;
    throw error;
  });
  return userIdPromise;
}

async function signIn(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  let userId = data.session?.user.id;
  if (!userId) {
    const { data: signedIn, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    userId = signedIn.user?.id;
    if (!userId) throw new Error('Anonymous sign-in returned no user');
  }
  await bootstrapUser(supabase, userId);
  return userId;
}
