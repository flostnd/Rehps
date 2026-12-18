import { useColorScheme } from 'react-native';

import { palette, type ThemeColors } from '@/theme/colors';

export function useThemeColors(): ThemeColors {
  return useColorScheme() === 'dark' ? palette.dark : palette.light;
}
