import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useTranslation } from 'react-i18next';

import { getSupabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { theme, Spacing, Fonts, Radii } from '@/constants/theme';
import { Background } from '@/components/Background';
import { phoneToEmail } from '@/lib/auth';

const ROLES = [
  { value: 'tenant', icon: 'home-outline', label: 'auth.register.tenant', desc: 'auth.register.tenantDesc' },
  { value: 'landlord', icon: 'key-outline', label: 'auth.register.landlord', desc: 'auth.register.landlordDesc' },
] as const;

export default function Register() {
  const { t } = useTranslation();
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
      setPhoneError(t('auth.validation.phoneStart'));
    } else {
      setPhoneError('');
    }
  }

  async function handleRegister() {
    if (!fullName.trim() || !phone.trim() || !password.trim() || !confirmPassword.trim()) {
      Toast.show({ type: 'error', text1: t('common.missingFields'), text2: t('common.missingFieldsDesc') });
      return;
    }
    if (phone.length < 8 || !['2', '3', '4'].includes(phone[0])) {
      Toast.show({ type: 'error', text1: t('common.invalidNumber'), text2: t('common.invalidNumberDesc') });
      return;
    }
    if (password.length < 6) {
      Toast.show({ type: 'error', text1: t('auth.register.weakPassword'), text2: t('auth.register.weakPasswordDesc') });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({ type: 'error', text1: t('common.missingFields'), text2: t('auth.register.passwordsMismatch') });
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
        text1: t('auth.register.registrationFailed'),
        text2: error.code === 'user_already_exists'
          ? t('auth.register.phoneExists')
          : error.message,
      });
    }
  }

  return (
    <Background>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <View style={styles.logoBox}>
          <View style={styles.logoCircle}>
            <Ionicons name="home" size={34} color={theme.light.textOnPrimary} />
          </View>
          <Text style={styles.appName}>{t('common.appName')}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>{t('auth.register.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.register.subtitle')}</Text>
          </View>

          <Input label={t('auth.register.fullNameLabel')} value={fullName} onChangeText={setFullName} placeholder={t('auth.register.fullNamePlaceholder')} leftIcon="person-outline" autoCapitalize="words" />
          <Input
            label={t('auth.register.phoneLabel')}
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder={t('auth.register.phonePlaceholder')}
            keyboardType="phone-pad"
            maxLength={8}
            error={phoneError}
            leftIcon="call-outline"
            leftLabel="+222"
          />
          <Input label={t('auth.register.passwordLabel')} value={password} onChangeText={setPassword} placeholder={t('auth.register.passwordPlaceholder')} secureTextEntry leftIcon="lock-closed-outline" maxLength={16} />
          <Input
            label={t('auth.register.confirmPasswordLabel')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            onBlur={() => setConfirmTouched(true)}
            placeholder={t('auth.register.confirmPasswordPlaceholder')}
            secureTextEntry
            leftIcon="lock-closed-outline"
            maxLength={16}
            error={passwordsMismatch ? t('auth.register.passwordsMismatch') : ''}
            hint={passwordsMatch ? t('auth.register.passwordsMatch') : ''}
          />

          <View>
            <Text style={styles.roleLabel}>{t('auth.register.iAm')}</Text>
            <View style={styles.roleRow}>
              {ROLES.map(r => (
                <Pressable key={r.value} onPress={() => setRole(r.value)} style={[styles.roleCard, role === r.value && styles.roleCardSelected]}>
                  <View style={[styles.roleIconBox, role === r.value && styles.roleIconBoxSelected]}>
                    <Ionicons name={r.icon} size={24} color={role === r.value ? theme.light.textOnPrimary : theme.light.textSecondary} />
                  </View>
                  <Text style={[styles.roleCardLabel, role === r.value && styles.roleCardLabelSelected]}>{t(r.label)}</Text>
                  <Text style={styles.roleCardDesc}>{t(r.desc)}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Button label={t('auth.register.createAccount')} onPress={handleRegister} loading={loading} />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/login')} style={styles.linkRow}>
          <Text style={styles.linkText}>{t('auth.register.alreadyHaveAccount')} <Text style={styles.linkBold}>{t('auth.register.signIn')}</Text></Text>
        </Pressable>

      </ScrollView>
    </KeyboardAvoidingView>
    </Background>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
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
    backgroundColor: theme.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 24,
    fontFamily: Fonts.bold,
    color: theme.light.textPrimary,
  },
  card: {
    backgroundColor: theme.light.surface,
    borderRadius: Radii.xl,
    padding: 24,
    gap: 20,
    borderWidth: 1,
    borderColor: theme.light.border,
  },
  cardHeader: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: theme.light.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: theme.light.textSecondary,
  },
  roleLabel: {
    fontSize: 14,
    fontFamily: Fonts.semiBold,
    color: theme.light.textPrimary,
    marginBottom: Spacing.two,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  roleCard: {
    flex: 1,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: theme.light.border,
    paddingVertical: 16,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.light.bg,
  },
  roleCardSelected: {
    borderColor: theme.light.primary,
    backgroundColor: theme.light.primarySoft,
  },
  roleIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radii.lg,
    backgroundColor: theme.light.bg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  roleIconBoxSelected: {
    backgroundColor: theme.light.primary,
  },
  roleCardLabel: {
    fontSize: 15,
    fontFamily: Fonts.semiBold,
    color: theme.light.textPrimary,
  },
  roleCardLabelSelected: {
    color: theme.light.primary,
  },
  roleCardDesc: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: theme.light.textSecondary,
    textAlign: 'center',
  },
  linkRow: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  linkText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: theme.light.textSecondary,
  },
  linkBold: {
    color: theme.light.primary,
    fontFamily: Fonts.semiBold,
  },
});
