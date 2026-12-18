import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { PersonalDataProvider, usePersonalData } from '@/context/personal-data';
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
        <StatusBar style="auto" />
        <RootNavigator />
      </PersonalDataProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { data, isLoading } = usePersonalData();

  if (isLoading) return null;

  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Protected guard={!data}>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!data}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Zurück' }} />
        <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
      </Stack.Protected>
    </Stack>
  );
}
