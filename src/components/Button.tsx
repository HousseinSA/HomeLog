import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';

import { Colors, Fonts, Radii } from '@/constants/theme';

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
        ? <ActivityIndicator color={isPrimary ? '#fff' : Colors.light.primary} />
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
    backgroundColor: Colors.light.primary,
  },
  outline: {
    borderWidth: 1.5,
    borderColor: Colors.light.primary,
  },
  label: {
    fontSize: 16,
    fontFamily: Fonts.semiBold,
    color: '#fff',
  },
  labelOutline: {
    color: Colors.light.primary,
  },
  dimmed: {
    opacity: 0.6,
  },
});
