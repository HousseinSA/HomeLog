import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/Button';
import { Colors, Spacing } from '@/constants/theme';

export default function LandlordDashboard() {
  const { profile, signOut } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Landlord Dashboard</Text>
      <Text style={styles.sub}>Welcome, {profile?.full_name}</Text>
      <Button label="Sign out" variant="outline" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.three, backgroundColor: Colors.light.background, padding: Spacing.four },
  title: { fontSize: 24, fontWeight: '700', color: Colors.light.text },
  sub: { fontSize: 15, color: Colors.light.textSecondary },
});
