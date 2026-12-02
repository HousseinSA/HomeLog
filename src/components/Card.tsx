import { View, StyleSheet, ViewProps } from 'react-native';

import { theme } from '@/constants/theme';

export function Card({ style, children, ...props }: ViewProps) {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.light.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.light.border,
  },
});
