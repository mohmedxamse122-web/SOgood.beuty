import { useState } from 'react';
import { Alert, View, Text } from 'react-native';
import { router } from 'expo-router';
import { Button, Field, GhostButton, Screen, Subtitle, Title } from '../src/components/ui';
import { resetPassword } from '../src/lib/auth';
import { isCloudMode } from '../src/lib/backendMode';
import { spacing } from '../src/theme';
import { useThemeColors } from '../src/theme/ThemeContext';
import { useT } from '../src/i18n';

export default function ForgotPasswordScreen() {
  const colors = useThemeColors();
  const t = useT();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    setBusy(true);
    const result = await resetPassword(email.trim());
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    Alert.alert(t.forgotTitle, t.resetSent.replace('{email}', email.trim()), [
      { text: t.backToLogin, onPress: () => router.replace('/login') },
    ]);
  }

  return (
    <Screen>
      <Title>{t.forgotTitle}</Title>
      <Subtitle>{t.forgotSubtitle}</Subtitle>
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
        error={error ?? undefined}
      />
      <Button label={t.sendReset} onPress={submit} loading={busy} disabled={busy} />
      <View style={{ height: spacing.sm }} />
      <GhostButton label={t.backToLogin} onPress={() => router.back()} />
      <Text style={{ color: colors.muted, marginTop: spacing.lg, fontSize: 12, textAlign: 'center' }}>
        {isCloudMode() ? t.resetCloudHint : t.resetDemoHint}
      </Text>
    </Screen>
  );
}
