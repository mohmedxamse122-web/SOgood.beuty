import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, Tap } from '../src/components/ui';
import { isCloudMode, isDemoMode } from '../src/lib/backendMode';
import {
  pickAndUploadAvatar,
  updateProfileCloud,
  validateEmailOptional,
  validateProfile,
} from '../src/lib/profile';
import { useAppStore } from '../src/store';
import { spacing } from '../src/theme';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { useT } from '../src/i18n';

function initialsFor(name?: string | null) {
  if (!name?.trim()) return 'SG';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function EditProfileScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const updateUser = useAppStore((s) => s.updateUser);
  const login = useAppStore((s) => s.login);

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, rise]);

  if (!user) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 24, paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.title, { fontFamily: fonts.display, color: colors.text }]}>
          {t.editProfileTitle}
        </Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginBottom: 20 }}>
          {t.signInToEditProfile}
        </Text>
        <Button label={t.logIn} onPress={() => router.replace('/login')} />
      </View>
    );
  }

  const profile = user;

  async function onPickAvatar() {
    setError(null);
    setAvatarBusy(true);
    const result = await pickAndUploadAvatar(profile.id);
    setAvatarBusy(false);
    if (!result.ok) {
      if (result.message !== 'No photo selected.') setError(result.message);
      return;
    }
    setAvatarUrl(result.data);
    if (isCloudMode() && profile.id) {
      const saved = await updateProfileCloud({
        name: name.trim() || profile.name,
        phone: phone.trim(),
        avatarUrl: result.data,
      });
      if (saved.ok) {
        updateUser({ avatarUrl: result.data, ...saved.data });
      } else {
        updateUser({ avatarUrl: result.data });
      }
    } else {
      updateUser({ avatarUrl: result.data });
    }
  }

  async function save() {
    setError(null);
    const profileErr = validateProfile({ name, phone });
    if (profileErr) {
      setError(profileErr);
      return;
    }
    if (isDemoMode()) {
      const emailErr = validateEmailOptional(email);
      if (emailErr) {
        setError(emailErr);
        return;
      }
    }

    setBusy(true);
    if (isCloudMode() && profile.id) {
      const result = await updateProfileCloud({
        name,
        phone,
        avatarUrl: avatarUrl ?? null,
      });
      setBusy(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      login({ ...profile, ...result.data, email: profile.email });
      Alert.alert(t.saved, t.profileUpdated);
      router.back();
      return;
    }

    updateUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || undefined,
      avatarUrl,
    });
    setBusy(false);
    Alert.alert(t.saved, t.profileUpdated);
    router.back();
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: insets.top + 12,
            paddingHorizontal: spacing.lg,
            paddingBottom: insets.bottom + 40,
          }}
        >
          <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
            <Tap onPress={() => router.back()} hitSlop={12} style={styles.back}>
              <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium }}>{t.visitBack}</Text>
            </Tap>

            <Text style={[styles.eyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
              SO GOOD
            </Text>
            <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>
              {t.editProfileTitle}
            </Text>
            <Text style={[styles.lead, { color: colors.muted, fontFamily: fonts.sans }]}>
              {isCloudMode() ? t.profileCloudHint : t.profileDemoHint}
            </Text>

            <View style={styles.avatarRow}>
              <Tap onPress={() => void onPickAvatar()} disabled={avatarBusy || busy}>
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, { backgroundColor: '#111111' }]}>
                    <Text style={[styles.avatarInitials, { fontFamily: fonts.sansBold }]}>
                      {initialsFor(name || profile.name)}
                    </Text>
                  </View>
                )}
              </Tap>
              <View style={{ flex: 1 }}>
                <Button
                  label={avatarBusy ? t.uploadingPhoto : t.changePhoto}
                  variant="ghost"
                  loading={avatarBusy}
                  disabled={avatarBusy || busy}
                  onPress={() => void onPickAvatar()}
                />
                <Text style={{ marginTop: 8, color: colors.muted, fontSize: 12, fontFamily: fonts.sans }}>
                  {t.photoHint}
                </Text>
              </View>
            </View>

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
                if (isDemoMode()) {
                  setEmail(v);
                  setError(null);
                }
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={isDemoMode() && !busy}
              placeholder="you@email.com"
            />
            {isCloudMode() && (
              <Text
                style={{
                  color: colors.muted,
                  fontSize: 12,
                  marginTop: -8,
                  marginBottom: 12,
                  fontFamily: fonts.sans,
                }}
              >
                {t.emailLockedHint}
              </Text>
            )}
            <Field
              label={t.phone}
              value={phone}
              onChangeText={(v) => {
                setPhone(v);
                setError(null);
              }}
              keyboardType="phone-pad"
              placeholder={t.phone}
              editable={!busy}
              error={error ?? undefined}
            />

            <View style={styles.accountBox}>
              <Text style={[styles.accountLabel, { fontFamily: fonts.sansMedium, color: colors.muted }]}>
                {t.accountDetails}
              </Text>
              <Text style={{ fontFamily: fonts.sans, color: colors.text, marginTop: 6 }}>
                {profile.email}
              </Text>
              {!!profile.id && (
                <Text style={{ fontFamily: fonts.sans, color: colors.muted, marginTop: 4, fontSize: 12 }}>
                  ID · {profile.id.slice(0, 8)}…
                </Text>
              )}
              <Text style={{ fontFamily: fonts.sans, color: colors.muted, marginTop: 4, fontSize: 12 }}>
                {(profile.role === 'admin' ? 'Admin' : 'Customer') +
                  ' · ' +
                  (isCloudMode() ? t.backendCloud : t.backendLocal)}
              </Text>
            </View>

            <Button
              label={t.saveChanges}
              variant="gold"
              loading={busy}
              disabled={busy || avatarBusy}
              onPress={() => void save()}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  back: { marginBottom: 16, alignSelf: 'flex-start' },
  eyebrow: { fontSize: 11, letterSpacing: 2.4, marginBottom: 6 },
  title: { fontSize: 36, lineHeight: 40, marginBottom: 8 },
  lead: { fontSize: 14, lineHeight: 20, marginBottom: 22 },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarInitials: { color: '#FFFFFF', fontSize: 24, letterSpacing: 1 },
  accountBox: {
    marginBottom: 24,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#E8E4DC',
  },
  accountLabel: {
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
});
