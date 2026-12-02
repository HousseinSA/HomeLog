/**
 * HomeLog / TenantCare — centralized design tokens.
 * Light-mode only for v1. All tokens live here so dark mode can be added later
 * by extending the `dark` object without touching component files.
 */

import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Theme colors
// ---------------------------------------------------------------------------

export const theme = {
  light: {
    // Backgrounds
    bg: '#F0FDFC',              // main screen background (light teal)
    bgPattern: '#D4F0ED',       // house pattern color
    surface: '#FFFFFF',         // standard cards/modals
    surfaceTinted: '#EBF3F2',   // featured summary cards

    // Borders
    border: '#DCE6E4',          // 1px subtle borders

    // Text
    textPrimary: '#132A28',
    textSecondary: '#4A5D5B',
    textMuted: '#6E8280',
    textOnPrimary: '#FFFFFF',

    // Primary brand
    primary: '#0F766E',
    primaryDark: '#115E59',
    primarySoft: '#E6F2F0',

    // Accent warm
    accentWarm: '#B45309',
    accentWarmSoft: '#FEF3C7',

    // Semantic
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
  },
  dark: {
    // Backgrounds
    bg: '#0B1413',
    surface: '#12201F',
    surfaceTinted: '#192C2A',
    bgPattern: '#1A3330',

    // Borders
    border: '#233B38',

    // Text
    textPrimary: '#F0FDFA',
    textSecondary: '#99B3B0',
    textMuted: '#6D8784',
    textOnPrimary: '#06201E',

    // Primary brand
    primary: '#14B8A6',
    primaryDark: '#0D9488',
    primarySoft: '#132E2B',

    // Accent warm
    accentWarm: '#F59E0B',
    accentWarmSoft: '#2E210B',

    // Semantic
    success: '#4ADE80',
    successSoft: '#102B1B',
    warning: '#FBBF24',
    warningSoft: '#2E220B',
    danger: '#F87171',
    dangerSoft: '#2E1313',
  },
} as const;

export type Theme = typeof theme.light;

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

export const Fonts = {
  regular: 'Inter_400Regular' as const,
  medium: 'Inter_500Medium' as const,
  semiBold: 'Inter_600SemiBold' as const,
  bold: 'Inter_700Bold' as const,
} as const;

// ---------------------------------------------------------------------------
// Border radius
// ---------------------------------------------------------------------------

export const Radii = {
  sm: 8,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;

// ---------------------------------------------------------------------------
// Spacing
// ---------------------------------------------------------------------------

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
