export const palette = {
  light: {
    background: '#F5F6F8',
    surface: '#FFFFFF',
    text: '#11181C',
    textMuted: '#687076',
    border: '#E2E5E9',
    primary: '#FF5A36',
    success: '#2BB673',
  },
  dark: {
    background: '#0E1013',
    surface: '#1A1D21',
    text: '#ECEDEE',
    textMuted: '#9BA1A6',
    border: '#2A2E33',
    primary: '#FF6B4A',
    success: '#3CCB85',
  },
};

export type ThemeColors = typeof palette.light;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 20 } as const;
