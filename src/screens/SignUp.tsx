import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { Logo } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { SocialButtons } from '@/components/SocialButtons';
import { FieldError, TextField } from '@/components/TextField';
import { useAuth } from '@/context/auth';
import { EmailTakenError } from '@/db/users';
import { authStyles } from '@/styles/auth';
import { colors } from '@/theme';

const EMPTY = { fullName: '', email: '', password: '', repeat: '' };
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form | 'form', string>>;

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Enter a valid email.';
  if (form.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (form.repeat !== form.password) errors.repeat = 'Passwords do not match.';
  return errors;
}

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const bind = (key: keyof Form) => ({
    value: form[key],
    error: errors[key],
    onChangeText: (text: string) => {
      setForm((current) => ({ ...current, [key]: text }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    },
  });
  const goToSignIn = () => router.dismissTo('/sign-in');

  async function submit() {
    if (loading) return;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await signUp({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
    } catch (error) {
      setErrors(
        error instanceof EmailTakenError
          ? { email: 'This email already has an account.' }
          : { form: 'Something went wrong. Please try again.' },
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <GlassCard style={authStyles.card}>
        <View style={authStyles.logo}><Logo textColor={colors.white} /></View>
        <Text style={authStyles.title} accessibilityRole="header">Sign Up</Text>

        <View style={[authStyles.form, styles.compact]}>
          <TextField label="Full name:" placeholder="Enter your name..." autoComplete="name" autoCapitalize="words" {...bind('fullName')} />
          <TextField
            label="Email:"
            placeholder="Enter your email..."
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            {...bind('email')}
          />
          <TextField label="Password:" placeholder="Enter your password..." secureTextEntry autoCapitalize="none" autoComplete="new-password" {...bind('password')} />
          <TextField label="Repeat password:" placeholder="Repeat your password..." secureTextEntry autoCapitalize="none" autoComplete="new-password" onSubmitEditing={submit} {...bind('repeat')} />
          {!!errors.form && <FieldError>{errors.form}</FieldError>}
        </View>

        <Button title="Sign Up" onPress={submit} loading={loading} style={authStyles.submit} />
        <SocialButtons verb="Sign up" />

        <View style={authStyles.footer}>
          <Text style={authStyles.footerText}>Already have an account?</Text>
          <Pressable hitSlop={10} accessibilityRole="link" onPress={goToSignIn}>
            <Text style={authStyles.link}>Sign in</Text>
          </Pressable>
        </View>
      </GlassCard>
      <View style={styles.back}><BackButton onPress={goToSignIn} /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({ compact: { gap: 12 }, back: { marginTop: 20 } });
