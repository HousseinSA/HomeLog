import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useTranslation } from 'react-i18next';

import { getSupabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Colors, Spacing, Brand, Fonts, Radii } from '@/constants/theme';
import { phoneToEmail } from '@/lib/auth';

export default function Login() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  function handlePhoneChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    setPhone(digits);
    if (digits.length > 0 && !['2', '3', '4'].includes(digits[0])) {
      setPhoneError(t('auth.validation.phoneStart'));
    } else {
      setPhoneError('');
    }
  }

  async function handleLogin() {
    if (!phone.trim() || !password.trim()) {
      Toast.show({ type: 'error', text1: t('common.missingFields'), text2: t('common.missingFieldsDesc') });
      return;
    }
    if (phone.length < 8 || !['2', '3', '4'].includes(phone[0])) {
      Toast.show({ type: 'error', text1: t('common.invalidNumber'), text2: t('common.invalidNumberDesc') });
      return;
    }
    setLoading(true);
    const { error } = await getSupabase().auth.signInWithPassword({
      email: phoneToEmail(`+222${phone}`),
      password,
    });
    if (error) {
      setLoading(false);
      Toast.show({ type: 'error', text1: t('auth.login.signInFailed'), text2: t('auth.login.signInFailedDesc') });
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <View style={styles.logoBox}>
          <View style={styles.logoCircle}>
            <Ionicons name="home" size={34} color="#fff" />
          </View>
          <Text style={styles.appName}>{t('common.appName')}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>{t('auth.login.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.login.subtitle')}</Text>
          </View>

          <Input
            label={t('auth.login.phoneLabel')}
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder={t('auth.login.phonePlaceholder')}
            keyboardType="phone-pad"
            maxLength={8}
            error={phoneError}
            leftIcon="call-outline"
            leftLabel="+222"
          />
          <Input
            label={t('auth.login.passwordLabel')}
            value={password}
            onChangeText={setPassword}
            placeholder={t('auth.login.passwordPlaceholder')}
            secureTextEntry
            leftIcon="lock-closed-outline"
            maxLength={16}
          />

          <Button label={t('auth.login.signIn')} onPress={handleLogin} loading={loading} />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/register')} style={styles.linkRow}>
          <Text style={styles.linkText}>{t('auth.login.noAccount')} <Text style={styles.linkBold}>{t('auth.login.createOne')}</Text></Text>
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
    fontFamily: Fonts.bold,
    color: Colors.light.text,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radii.xl,
    padding: 24,
    gap: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: Colors.light.textSecondary,
  },
  linkRow: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  linkText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: Colors.light.textSecondary,
  },
  linkBold: {
    color: Brand.primary,
    fontFamily: Fonts.semiBold,
  },
});
