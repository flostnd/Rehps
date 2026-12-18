import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { ConnectionError } from '@/components/connection-error';
import { PersonalDataProvider, usePersonalData } from '@/context/personal-data';
import { SessionsProvider, useSessions } from '@/context/sessions';
import { useWorkouts, WorkoutsProvider } from '@/context/workouts';
import { palette } from '@/theme/colors';

export default function RootLayout() {
  const scheme = useColorScheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = scheme === 'dark' ? palette.dark : palette.light;

  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={theme}>
      <PersonalDataProvider>
        <WorkoutsProvider>
          <SessionsProvider>
            <StatusBar style="auto" />
            <RootNavigator />
          </SessionsProvider>
        </WorkoutsProvider>
      </PersonalDataProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const personal = usePersonalData();
  const workouts = useWorkouts();
  const sessions = useSessions();
  const { data } = personal;

  if (personal.isLoading || workouts.isLoading || sessions.isLoading) return null;

  // Ohne Fehleransicht würde ein Ladefehler wie „keine persönlichen Daten“ aussehen und den Willkommensscreen zeigen.
  if (personal.error || workouts.error || sessions.error) {
    return (
      <ConnectionError
        onRetry={() => {
          if (personal.error) personal.reload();
          if (workouts.error) workouts.reload();
          if (sessions.error) sessions.reload();
        }}
      />
    );
  }

  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Protected guard={!data}>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!data}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Zurück' }} />
        <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
        <Stack.Screen name="workout-editor" options={{ presentation: 'modal' }} />
        <Stack.Screen name="workout-session" options={{ presentation: 'fullScreenModal' }} />
      </Stack.Protected>
    </Stack>
  );
}
