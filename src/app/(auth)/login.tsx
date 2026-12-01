import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { getSupabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Colors, Spacing, Brand } from '@/constants/theme';
import { phoneToEmail } from '@/lib/auth';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  function handlePhoneChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    setPhone(digits);
    if (digits.length > 0 && !['2', '3', '4'].includes(digits[0])) {
      setPhoneError('Number must start with 2, 3, or 4');
    } else {
      setPhoneError('');
    }
  }

  async function handleLogin() {
    if (!phone.trim() || !password.trim()) {
      Toast.show({ type: 'error', text1: 'Missing fields', text2: 'Please fill in all fields.' });
      return;
    }
    if (phone.length < 8 || !['2', '3', '4'].includes(phone[0])) {
      Toast.show({ type: 'error', text1: 'Invalid number', text2: 'Please enter a valid Mauritanian phone number.' });
      return;
    }
    setLoading(true);
    const { error } = await getSupabase().auth.signInWithPassword({
      email: phoneToEmail(`+222${phone}`),
      password,
    });
    if (error) {
      setLoading(false);
      Toast.show({ type: 'error', text1: 'Sign in failed', text2: 'Incorrect phone number or password.' });
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <View style={styles.logoBox}>
          <View style={styles.logoCircle}>
            <Ionicons name="home" size={34} color="#fff" />
          </View>
          <Text style={styles.appName}>HomeLog</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </View>

          <Input
            label="Phone number"
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder="XXXX XXXX"
            keyboardType="phone-pad"
            maxLength={8}
            error={phoneError}
            leftIcon="call-outline"
            leftLabel="+222"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            leftIcon="lock-closed-outline"
            maxLength={16}
          />

          <Button label="Sign in" onPress={handleLogin} loading={loading} />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/register')} style={styles.linkRow}>
          <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Create one</Text></Text>
        </Pressable>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: Spacing.five,
    gap: 28,
    justifyContent: 'center',
  },
  logoBox: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Brand.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 20,
    padding: 24,
    gap: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  linkRow: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  linkText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  linkBold: {
    color: Brand.primary,
    fontWeight: '600',
  },
});
