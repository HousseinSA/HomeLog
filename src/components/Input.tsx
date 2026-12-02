import { useState } from 'react';
import { TextInput, Text, View, StyleSheet, TextInputProps, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, Fonts, Radii } from '@/constants/theme';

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
          <Ionicons name={leftIcon} size={18} color={Colors.light.textDisabled} style={styles.leftIcon} />
        )}

        {leftLabel && (
          <Text style={[styles.leftLabel, leftIcon && styles.leftLabelWithIcon]}>{leftLabel}</Text>
        )}

        <TextInput
          style={[styles.input, (leftIcon || leftLabel) && styles.inputIndented, style]}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={Colors.light.textDisabled}
          secureTextEntry={hidden}
          {...props}
        />
        {secureTextEntry && (
          <Pressable onPress={() => setHidden(h => !h)} style={styles.eyeBtn}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Colors.light.textDisabled}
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
    color: Colors.light.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1.5,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surface,
  },
  leftIcon: {
    paddingStart: 12,
  },
  leftLabel: {
    paddingHorizontal: 12,
    fontSize: 16,
    color: Colors.light.textDisabled,
    borderEndWidth: 1.5,
    borderEndColor: Colors.light.border,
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
    color: Colors.light.text,
  },
  inputIndented: {
    paddingHorizontal: 8,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
  },
  focused: { borderColor: Colors.light.primary },
  errored: { borderColor: Colors.light.errorBorder },
  hint: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  error: {
    fontSize: 12,
    color: Colors.light.errorText,
  },
});
