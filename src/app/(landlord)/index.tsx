import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/Button';
import { Background } from '@/components/Background';
import { theme, Spacing, Fonts } from '@/constants/theme';

export default function LandlordDashboard() {
  const { profile, signOut } = useAuth();
  return (
    <Background>
      <View style={styles.content}>
        <Text style={styles.title}>Landlord Dashboard</Text>
        <Text style={styles.sub}>Welcome, {profile?.full_name}</Text>
        <Button label="Sign out" variant="outline" onPress={signOut} />
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.three, padding: Spacing.four },
  title: { fontSize: 24, fontFamily: Fonts.bold, color: theme.light.textPrimary },
  sub: { fontSize: 15, fontFamily: Fonts.regular, color: theme.light.textSecondary },
});
