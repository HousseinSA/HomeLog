import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { Background } from '@/components/Background';
import { theme } from '@/constants/theme';

export default function Index() {
  const { session, profile, loading } = useAuth();

  if (loading || (session && !profile)) {
    return (
      <Background>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color={theme.light.primary} />
        </View>
      </Background>
    );
  }

  if (!session) return <Redirect href="/(auth)/login" />;
  if (profile?.role === 'landlord') return <Redirect href="/(landlord)" />;
  return <Redirect href="/(tenant)" />;
}
