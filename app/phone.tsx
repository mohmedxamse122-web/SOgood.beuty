import { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '../src/components/ui';
import { useAppStore } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useT } from '../src/i18n';
import { spacing } from '../src/theme';

/** Somalia only — fixed country for callback / contact */
const SO_DIAL = '+252';
const SO_FLAG = require('../assets/flags/somalia.png');

function normalizeSomaliaLocal(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  // Strip country code if pasted
  if (digits.startsWith('252')) digits = digits.slice(3);
  // Drop leading 0 (common local habit)
  if (digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 9);
}

function isValidSomaliaLocal(local: string): boolean {
  // Typical mobile: 8–9 digits, often starts with 6
  return local.length >= 8 && local.length <= 9;
}

/**
 * Phone entry — same idea as the Figma reference (Uber-style),
 * but SO GOOD branded and Somalia (+252) only.
 */
export default function PhoneScreen() {
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const login = useAppStore((s) => s.login);
  const existing = useAppStore((s) => s.user);
  const [local, setLocal] = useState(() => {
    const p = existing?.phone || '';
    return normalizeSomaliaLocal(p);
  });
  const [error, setError] = useState<string | null>(null);

  const e164 = useMemo(() => `${SO_DIAL}${local}`, [local]);
  const canContinue = isValidSomaliaLocal(local);

  function onContinue() {
    if (!canContinue) {
      setError(t.phoneInvalid);
      return;
    }
    setError(null);
    const name = existing?.name || local;
    login({
      id: existing?.id,
      name,
      email: existing?.email || `${local}@phone.sogood.local`,
      phone: e164,
      role: existing?.role,
    });
    router.replace('/(tabs)/home');
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: spacing.lg,
          paddingBottom: insets.bottom + 40,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Tap onPress={() => router.back()} hitSlop={12} style={styles.backHit}>
          <View style={styles.backCircle}>
            <Ionicons name="chevron-back" size={22} color="#111111" />
          </View>
        </Tap>

        <Text style={[styles.title, { fontFamily: fonts.sansBold }]}>{t.phoneEnterTitle}</Text>

        <View style={styles.phoneRow}>
          {/* Somalia only — not a picker */}
          <View style={styles.countryChip} accessibilityLabel={t.phoneSomaliaLabel}>
            <Image source={SO_FLAG} style={styles.flag} resizeMode="cover" />
            <Text style={[styles.countryCode, { fontFamily: fonts.sansSemi }]}>{SO_DIAL}</Text>
          </View>

          <View style={[styles.inputWrap, error ? styles.inputError : null]}>
            <TextInput
              value={local}
              onChangeText={(v) => {
                setLocal(normalizeSomaliaLocal(v));
                if (error) setError(null);
              }}
              placeholder={t.phoneMobilePlaceholder}
              placeholderTextColor="#9A9A9A"
              keyboardType="phone-pad"
              autoFocus
              textContentType="telephoneNumber"
              style={[styles.input, { fontFamily: fonts.sans }]}
            />
          </View>
        </View>

        {!!error && (
          <Text style={[styles.error, { fontFamily: fonts.sans }]}>{error}</Text>
        )}

        <Text style={[styles.somaliaHint, { fontFamily: fonts.sans }]}>
          {t.phoneSomaliaLabel} · {SO_DIAL}
        </Text>

        <Tap
          onPress={onContinue}
          disabled={!canContinue}
          style={[styles.continueBtn, !canContinue && styles.continueDisabled]}
        >
          <Text style={[styles.continueText, { fontFamily: fonts.sansSemi }]}>
            {t.phoneContinue}
          </Text>
        </Tap>

        <Text style={[styles.consent, { fontFamily: fonts.sans }]}>{t.phoneConsent}</Text>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={[styles.orText, { fontFamily: fonts.sansMedium }]}>{t.phoneOrEmail}</Text>
          <View style={styles.orLine} />
        </View>

        <Tap style={styles.emailBtn} onPress={() => router.push('/login')}>
          <Text style={[styles.emailBtnText, { fontFamily: fonts.sansSemi }]}>{t.logIn}</Text>
        </Tap>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  backHit: { alignSelf: 'flex-start', marginBottom: 20 },
  backCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F3F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    color: '#111111',
    marginBottom: 28,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  countryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F3F3',
    paddingHorizontal: 12,
    borderRadius: 10,
    minWidth: 96,
  },
  flag: {
    width: 28,
    height: 20,
    borderRadius: 2,
    backgroundColor: '#4189DD',
  },
  countryCode: { fontSize: 15, color: '#111111' },
  inputWrap: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#111111',
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
    minHeight: 52,
  },
  inputError: { borderColor: '#C0392B' },
  input: {
    fontSize: 16,
    color: '#111111',
    paddingVertical: 12,
  },
  error: {
    marginTop: 10,
    color: '#C0392B',
    fontSize: 13,
  },
  somaliaHint: {
    marginTop: 10,
    color: '#6B6B6B',
    fontSize: 12,
  },
  continueBtn: {
    marginTop: 22,
    backgroundColor: '#111111',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueDisabled: { opacity: 0.35 },
  continueText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  consent: {
    marginTop: 18,
    fontSize: 12,
    lineHeight: 18,
    color: '#6B6B6B',
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 28,
    marginBottom: 16,
  },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: '#E5E5E5' },
  orText: { color: '#6B6B6B', fontSize: 13 },
  emailBtn: {
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  emailBtnText: { color: '#111111', fontSize: 15 },
});
