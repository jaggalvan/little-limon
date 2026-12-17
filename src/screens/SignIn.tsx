import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { Logo } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { SocialButtons } from '@/components/SocialButtons';
import { FieldError, TextField, type TextInputHandle } from '@/components/TextField';
import { useAuth } from '@/context/auth';
import { notify } from '@/lib/dialogs';
import { authStyles } from '@/styles/auth';
import { colors } from '@/theme';

export default function SignInScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInputHandle>(null);

  async function submit() {
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      // Si funciona, el layout cambia solo a Home.
      if (!(await signIn(email.trim(), password))) setError('Incorrect email or password.');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <GlassCard style={authStyles.card}>
        <View style={authStyles.logo}><Logo textColor={colors.white} /></View>
        <Text style={authStyles.title} accessibilityRole="header">Sign In</Text>

        <View style={authStyles.form}>
          <TextField
            label="Email:"
            placeholder="Enter your email..."
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <TextField
            ref={passwordRef}
            label="Password:"
            placeholder="Enter your password..."
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            onSubmitEditing={submit}
          />
        </View>
        <Pressable
          style={styles.forgot}
          hitSlop={10}
          accessibilityRole="button"
          onPress={() => notify('Forgot your password?', 'Accounts are stored only on this device, so the password cannot be reset by email.')}
        >
          <Text style={authStyles.small}>Forgot your password?</Text>
        </Pressable>

        {!!error && <FieldError>{error}</FieldError>}
        <Button title="Sign In" onPress={submit} loading={loading} style={authStyles.submit} />
        <SocialButtons verb="Continue" />

        <View style={authStyles.footer}>
          <Text style={authStyles.footerText}>Don&apos;t have an account?</Text>
          <Pressable hitSlop={10} accessibilityRole="link" onPress={() => router.navigate('/sign-up')}>
            <Text style={authStyles.link}>Sign up</Text>
          </Pressable>
        </View>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({ forgot: { alignSelf: 'flex-end', marginTop: 8 } });
