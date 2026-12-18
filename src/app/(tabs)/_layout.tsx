import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Tabs } from 'expo-router';
import { Pressable } from 'react-native';
import type { ComponentProps } from 'react';

import { useThemeColors } from '@/hooks/use-theme-colors';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Heute', icon: 'today-outline' },
  { name: 'workouts', title: 'Workouts', icon: 'barbell-outline' },
  { name: 'progress', title: 'Fortschritt', icon: 'stats-chart-outline' },
  { name: 'profile', title: 'Profil', icon: 'person-outline' },
];

export default function TabLayout() {
  const colors = useThemeColors();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
      }}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={color as string} size={size} />,
            headerRight:
              tab.name === 'workouts'
                ? () => (
                    <Pressable
                      onPress={() => router.push('/workout-editor')}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Neues Workout"
                      style={{ paddingHorizontal: 16 }}>
                      <Ionicons name="add" size={28} color={colors.primary} />
                    </Pressable>
                  )
                : undefined,
          }}
        />
      ))}
    </Tabs>
  );
}
