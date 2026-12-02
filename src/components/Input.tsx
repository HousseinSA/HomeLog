import { useState } from 'react';
import { TextInput, Text, View, StyleSheet, TextInputProps, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { theme, Fonts, Radii } from '@/constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftLabel?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}

export function Input({ label, error, hint, leftLabel, leftIcon, style, secureTextEntry, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry ?? false);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputRow, focused && styles.focused, !!error && styles.errored]}>

        {leftIcon && (
          <Ionicons name={leftIcon} size={18} color={theme.light.textMuted} style={styles.leftIcon} />
        )}

        {leftLabel && (
          <Text style={[styles.leftLabel, leftIcon && styles.leftLabelWithIcon]}>{leftLabel}</Text>
        )}

        <TextInput
          style={[styles.input, (leftIcon || leftLabel) && styles.inputIndented, style]}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={theme.light.textMuted}
          secureTextEntry={hidden}
          {...props}
        />
        {secureTextEntry && (
          <Pressable onPress={() => setHidden(h => !h)} style={styles.eyeBtn}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={theme.light.textMuted}
            />
          </Pressable>
        )}
      </View>

      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 4 },
  label: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: theme.light.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: theme.light.border,
    borderRadius: Radii.md,
    backgroundColor: theme.light.surface,
  },
  leftIcon: {
    paddingStart: 12,
  },
  leftLabel: {
    paddingHorizontal: 12,
    fontSize: 16,
    color: theme.light.textMuted,
    borderEndWidth: 0.5,
    borderEndColor: theme.light.border,
    height: '100%',
    textAlignVertical: 'center',
    lineHeight: 45,
  },
  leftLabelWithIcon: {
    paddingStart: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 14,
    fontSize: 16,
    color: theme.light.textPrimary,
  },
  inputIndented: {
    paddingHorizontal: 8,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
  },
  focused: { borderColor: theme.light.primary },
  errored: { borderColor: theme.light.danger },
  hint: {
    fontSize: 12,
    color: theme.light.textSecondary,
  },
  error: {
    fontSize: 12,
    color: theme.light.danger,
  },
});
