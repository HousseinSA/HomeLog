import { View, Text, StyleSheet } from 'react-native';

import { theme, Spacing, Fonts } from '@/constants/theme';

export default function LandlordProfile() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Landlord Profile</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.three, backgroundColor: theme.light.bg, padding: Spacing.four },
  title: { fontSize: 24, fontFamily: Fonts.bold, color: theme.light.textPrimary },
});
