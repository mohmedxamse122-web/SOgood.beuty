import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Field, GhostButton, Screen, Subtitle, Tap, Title } from '../src/components/ui';
import { signInWithEmail, signInWithOAuth } from '../src/lib/auth';
import { isCloudMode } from '../src/lib/backendMode';
import { useAppStore } from '../src/store';
import { useThemeColors } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';

export default function LoginScreen() {
  const colors = useThemeColors();
  const t = useT();
  const login = useAppStore((s) => s.login);
  const params = useLocalSearchParams<{ redirect?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function goAfterLogin() {
    const redirect = typeof params.redirect === 'string' ? params.redirect : '';
    if (redirect.startsWith('/')) {
      router.replace(redirect as never);
      return;
    }
    router.replace('/(tabs)/home');
  }

  async function onLogin() {
    setError(null);
    setBusy(true);
    const result = await signInWithEmail(email, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    login(result.user);
    goAfterLogin();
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
          <Title>{t.welcomeBack}</Title>
          <Subtitle>
            {isCloudMode() ? t.loginSubtitle : `${t.loginSubtitle}\n(${t.authLocalMode})`}
          </Subtitle>

          <Tap onPress={() => router.replace('/phone')} style={{ marginBottom: spacing.md }}>
            <Text style={[styles.link, { color: colors.gold }]}>{t.phoneEnterTitle} →</Text>
          </Tap>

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
            label={t.password}
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              setError(null);
            }}
            passwordToggle
            autoComplete="password"
            textContentType="password"
            placeholder={t.password}
            editable={!busy}
            error={error ?? undefined}
          />

          <Tap disabled={busy} onPress={() => router.push('/forgot-password')}>
            <Text style={[styles.link, { color: colors.gold }]}>{t.forgotPassword}</Text>
          </Tap>

          <Button label={t.logIn} onPress={onLogin} loading={busy} disabled={busy} />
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
          <Tap
            disabled={busy}
            onPress={() => router.push('/signup')}
            style={{ marginTop: spacing.lg }}
          >
            <Text style={[styles.switch, { color: colors.muted }]}>{t.newHere}</Text>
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
  link: { fontWeight: '700', marginBottom: spacing.lg },
  switch: { textAlign: 'center', fontWeight: '600' },
});
