import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Button, Field, GhostButton, Screen, Subtitle, Tap, Title } from '../src/components/ui';
import { signInWithOAuth, signUpWithEmail } from '../src/lib/auth';
import { isCloudMode } from '../src/lib/backendMode';
import { useAppStore } from '../src/store';
import { useThemeColors } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';

export default function SignUpScreen() {
  const colors = useThemeColors();
  const t = useT();
  const login = useAppStore((s) => s.login);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSignUp() {
    setError(null);
    setBusy(true);
    const result = await signUpWithEmail({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    if (result.needsEmailVerification) {
      Alert.alert(
        t.checkEmail,
        t.verifyEmailSent.replace('{email}', email.trim().toLowerCase()),
        [{ text: t.backToLogin, onPress: () => router.replace('/login') }]
      );
      return;
    }

    login(result.user);
    router.replace('/(tabs)/home');
  }

  async function continueWith(provider: 'google' | 'apple') {
    setError(null);
    setBusy(true);
    const result = await signInWithOAuth(provider);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
    }
  }

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.pad}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Title>{t.createAccount}</Title>
          <Subtitle>
            {isCloudMode() ? t.signupSubtitle : `${t.signupSubtitle}\n(${t.authLocalMode})`}
          </Subtitle>

          <Field
            label={t.name}
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError(null);
            }}
            placeholder={t.name}
            editable={!busy}
            autoComplete="name"
            textContentType="name"
          />
          <Field
            label={t.email}
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setError(null);
            }}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            placeholder="you@email.com"
            editable={!busy}
          />
          <Field
            label={t.phone}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder={t.phone}
            editable={!busy}
          />
          <Field
            label={t.password}
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              setError(null);
            }}
            passwordToggle
            autoComplete="new-password"
            textContentType="newPassword"
            placeholder={t.password}
            editable={!busy}
            error={error ?? undefined}
          />

          <Text style={{ color: colors.muted, fontSize: 12, marginBottom: spacing.md }}>
            {t.passwordHint}
          </Text>

          <Button label={t.signUp} onPress={onSignUp} loading={busy} disabled={busy} />
          <View style={{ height: spacing.sm }} />
          <GhostButton
            label={t.continueGoogle}
            onPress={() => {
              if (!busy) void continueWith('google');
            }}
          />
          <View style={{ height: spacing.sm }} />
          <GhostButton
            label={t.continueApple}
            onPress={() => {
              if (!busy) void continueWith('apple');
            }}
          />
          <Tap disabled={busy} onPress={() => router.push('/login')} style={{ marginTop: spacing.lg }}>
            <Text style={[styles.switch, { color: colors.muted }]}>{t.haveAccount}</Text>
          </Tap>
          <Tap
            disabled={busy}
            onPress={() => router.replace('/(tabs)/home')}
            style={{ marginTop: spacing.md }}
          >
            <Text style={[styles.switch, { color: colors.gold }]}>{t.continueAsGuest}</Text>
          </Tap>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
  switch: { textAlign: 'center', fontWeight: '600' },
});
