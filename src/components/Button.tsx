import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';

import { theme, Fonts, Radii } from '@/constants/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', loading, disabled }: ButtonProps) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.outline,
        (pressed || disabled) && styles.dimmed,
      ]}>
      {loading
        ? <ActivityIndicator color={isPrimary ? theme.light.textOnPrimary : theme.light.primary} />
        : <Text style={[styles.label, !isPrimary && styles.labelOutline]}>{label}</Text>
      }
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: Radii.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  primary: {
    backgroundColor: theme.light.primary,
  },
  outline: {
    borderWidth: 1,
    borderColor: theme.light.primary,
  },
  label: {
    fontSize: 16,
    fontFamily: Fonts.semiBold,
    color: theme.light.textOnPrimary,
  },
  labelOutline: {
    color: theme.light.primary,
  },
  dimmed: {
    opacity: 0.6,
  },
});
