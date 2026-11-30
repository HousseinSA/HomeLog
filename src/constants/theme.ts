/**
 * HomeLog / TenantCare — centralized design tokens.
 * Light-mode only for v1. All tokens live here so dark mode can be added later
 * by extending the `dark` object without touching component files.
 */

import '@/global.css';

import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Brand
// ---------------------------------------------------------------------------
export const Brand = {
  /** Primary brand — Desert Amber */
  primary: '#D97706',
  /** Pressed / active state */
  primaryDark: '#B45309',
  /** Light tinted surface behind brand elements */
  primarySurface: '#FEF3C7',
  /** High-contrast text on amber backgrounds */
  primaryForeground: '#1C1917',
} as const;

// ---------------------------------------------------------------------------
// Semantic status colors
// ---------------------------------------------------------------------------
export const Status = {
  /** paid, resolved, verified, active */
  successText: '#166534',
  successBg: '#DCFCE7',
  successBorder: '#86EFAC',

  /** pending, in_progress, queued */
  warningText: '#92400E',
  warningBg: '#FEF3C7',
  warningBorder: '#FCD34D',

  /** overdue, emergency, failed */
  errorText: '#991B1B',
  errorBg: '#FEE2E2',
  errorBorder: '#FCA5A5',

  /** informational / open */
  infoText: '#1E40AF',
  infoBg: '#DBEAFE',
  infoBorder: '#93C5FD',
} as const;

// ---------------------------------------------------------------------------
// Full palette (light only for v1; dark shell kept for future extension)
// ---------------------------------------------------------------------------
export const Colors = {
  light: {
    // Base
    text: '#111827',
    textSecondary: '#6B7280',
    textDisabled: '#9CA3AF',

    // Surfaces
    background: '#F9FAFB',
    surface: '#FFFFFF',
    backgroundElement: '#F3F4F6',
    backgroundSelected: '#E5E7EB',

    // Borders
    border: '#E5E7EB',
    borderStrong: '#D1D5DB',

    // Brand aliases
    primary: Brand.primary,
    primaryDark: Brand.primaryDark,
    primarySurface: Brand.primarySurface,
    primaryForeground: Brand.primaryForeground,

    // Status aliases
    ...Status,
  },
  // Shell for future dark mode — mirrors light keys
  dark: {
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    textDisabled: '#6B7280',
    background: '#111827',
    surface: '#1F2937',
    backgroundElement: '#374151',
    backgroundSelected: '#4B5563',
    border: '#374151',
    borderStrong: '#4B5563',
    primary: Brand.primary,
    primaryDark: Brand.primaryDark,
    primarySurface: '#3D2A00',
    primaryForeground: Brand.primaryForeground,
    ...Status,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
