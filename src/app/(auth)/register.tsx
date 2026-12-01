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

const ROLES = [
  { value: 'tenant', icon: 'home-outline', label: 'Tenant', desc: 'I rent a property' },
  { value: 'landlord', icon: 'key-outline', label: 'Landlord', desc: 'I own properties' },
] as const;

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [role, setRole] = useState<'tenant' | 'landlord'>('tenant');
  const [loading, setLoading] = useState(false);

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmTouched && confirmPassword.length > 0 && password !== confirmPassword;

  function handlePhoneChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    setPhone(digits);
    if (digits.length > 0 && !['2', '3', '4'].includes(digits[0])) {
      setPhoneError('Number must start with 2, 3, or 4');
    } else {
      setPhoneError('');
    }
  }

  async function handleRegister() {
    if (!fullName.trim() || !phone.trim() || !password.trim() || !confirmPassword.trim()) {
      Toast.show({ type: 'error', text1: 'Missing fields', text2: 'Please fill in all fields.' });
      return;
    }
    if (phone.length < 8 || !['2', '3', '4'].includes(phone[0])) {
      Toast.show({ type: 'error', text1: 'Invalid number', text2: 'Please enter a valid Mauritanian phone number.' });
      return;
    }
    if (password.length < 6) {
      Toast.show({ type: 'error', text1: 'Weak password', text2: 'Password must be at least 6 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({ type: 'error', text1: 'Password mismatch', text2: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    const fullPhone = `+222${phone}`;
    const { error } = await getSupabase().auth.signUp({
      email: phoneToEmail(fullPhone),
      password,
      options: { data: { full_name: fullName.trim(), phone: fullPhone, role } },
    });
    if (error) {
      setLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Registration failed',
        text2: error.code === 'user_already_exists'
          ? 'An account with this phone number already exists.'
          : error.message,
      });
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
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Join HomeLog today</Text>
          </View>

          <Input label="Full name" value={fullName} onChangeText={setFullName} placeholder="John Doe" leftIcon="person-outline" autoCapitalize="words" />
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
          <Input label="Password" value={password} onChangeText={setPassword} placeholder="6–16 characters" secureTextEntry leftIcon="lock-closed-outline" maxLength={16} />
          <Input
            label="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            onBlur={() => setConfirmTouched(true)}
            placeholder="Repeat your password"
            secureTextEntry
            leftIcon="lock-closed-outline"
            maxLength={16}
            error={passwordsMismatch ? 'Passwords do not match' : ''}
            hint={passwordsMatch ? '✓ Passwords match' : ''}
          />

          <View>
            <Text style={styles.roleLabel}>I am a</Text>
            <View style={styles.roleRow}>
              {ROLES.map(r => (
                <Pressable key={r.value} onPress={() => setRole(r.value)} style={[styles.roleCard, role === r.value && styles.roleCardSelected]}>
                  <View style={[styles.roleIconBox, role === r.value && styles.roleIconBoxSelected]}>
                    <Ionicons name={r.icon} size={24} color={role === r.value ? '#fff' : Colors.light.textSecondary} />
                  </View>
                  <Text style={[styles.roleCardLabel, role === r.value && styles.roleCardLabelSelected]}>{r.label}</Text>
                  <Text style={styles.roleCardDesc}>{r.desc}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Button label="Create account" onPress={handleRegister} loading={loading} />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/login')} style={styles.linkRow}>
          <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Sign in</Text></Text>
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
  roleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: Spacing.two,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  roleCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    paddingVertical: 16,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.light.background,
  },
  roleCardSelected: {
    borderColor: Brand.primary,
    backgroundColor: Brand.primarySurface,
  },
  roleIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.light.backgroundElement,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  roleIconBoxSelected: {
    backgroundColor: Brand.primary,
  },
  roleCardLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.light.text,
  },
  roleCardLabelSelected: {
    color: Brand.primaryDark,
  },
  roleCardDesc: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    textAlign: 'center',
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
