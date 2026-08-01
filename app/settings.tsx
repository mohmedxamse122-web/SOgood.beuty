import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, Tap } from '../src/components/ui';
import { useAppStore } from '../src/store';
import { spacing } from '../src/theme';
import { useThemeColors } from '../src/theme/ThemeContext';
import {
  getPushPermissionStatus,
  openSettingsForNotifications,
  registerForPushNotifications,
  unregisterPushToken,
} from '../src/lib/notifications';
import {
  DEFAULT_PREFS,
  fetchNotificationPrefs,
  saveNotificationPrefs,
  type NotificationPrefs,
} from '../src/lib/notificationInbox';
import { getBackendMode, isDemoMode } from '../src/lib/backendMode';
import { useT } from '../src/i18n';
import { LANG_LABELS, Lang } from '../src/i18n/dictionaries';

const LANGS: Lang[] = ['fr', 'en', 'so', 'ar'];
const hairline = StyleSheet.hairlineWidth;

export default function SettingsScreen() {
  const colors = useThemeColors();
  const t = useT();
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const user = useAppStore((s) => s.user);
  const [prefs, setPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);
  const [perm, setPerm] = useState<string>('undetermined');

  useEffect(() => {
    void fetchNotificationPrefs().then(setPrefs);
    void getPushPermissionStatus().then(setPerm);
  }, []);

  async function updatePref(patch: Partial<NotificationPrefs>) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await saveNotificationPrefs(next);
    if (patch.pushEnabled === false) {
      updateSettings({ notifications: false });
      void unregisterPushToken(user?.id);
    }
    if (patch.pushEnabled === true) {
      updateSettings({ notifications: true });
      const token = await registerForPushNotifications(user?.id);
      const status = await getPushPermissionStatus();
      setPerm(status);
      if (!token && status === 'denied') {
        Alert.alert(
          t.notifications,
          'Push permission is off. You can still use the in-app inbox. Open system settings to enable alerts.',
          [
            { text: 'OK', style: 'cancel' },
            { text: 'Open settings', onPress: () => openSettingsForNotifications() },
          ]
        );
      }
    }
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 16 }}>
          {t.settings}
        </Text>

        {isDemoMode() ? (
          <Text style={{ color: colors.muted, fontSize: 12, marginBottom: 12 }}>
            Demo Mode — preferences are local; push is simulated via inbox only.
          </Text>
        ) : null}

        <Text style={{ fontWeight: '700', color: colors.text, marginBottom: 8 }}>
          {t.notifications}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 12, marginBottom: 12 }}>
          {t.notificationsHint} · Permission: {perm}
        </Text>

        {(
          [
            ['pushEnabled', 'Push alerts'],
            ['orderUpdates', 'Order status updates'],
            ['payments', 'Payment & refund updates'],
            ['promotions', 'Promotions & campaigns'],
          ] as const
        ).map(([key, label]) => (
          <View
            key={key}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
              borderBottomWidth: hairline,
              borderBottomColor: colors.border,
            }}
          >
            <Text style={{ flex: 1, fontWeight: '600', color: colors.text }}>{label}</Text>
            <Switch
              value={prefs[key]}
              onValueChange={(v) => void updatePref({ [key]: v })}
              trackColor={{ true: colors.accent, false: colors.border }}
            />
          </View>
        ))}

        <Tap
          style={{ paddingVertical: 14 }}
          onPress={() => router.push('/notifications')}
        >
          <Text style={{ fontWeight: '600', color: colors.gold }}>Open notification inbox →</Text>
        </Tap>

        <Text style={{ fontWeight: '700', color: colors.text, marginTop: 20, marginBottom: 6 }}>
          {t.language}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 12, marginBottom: 12 }}>{t.languageHint}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {LANGS.map((code) => {
            const active = settings.language === code;
            return (
              <Tap
                key={code}
                onPress={() => updateSettings({ language: code })}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderWidth: 1,
                  borderColor: active ? colors.accent : colors.border,
                  backgroundColor: active ? colors.accent : colors.bg,
                }}
              >
                <Text
                  style={{
                    color: active ? colors.bg : colors.text,
                    fontWeight: active ? '700' : '500',
                    fontSize: 13,
                  }}
                >
                  {LANG_LABELS[code]}
                </Text>
              </Tap>
            );
          })}
        </View>

        <View
          style={{
            paddingVertical: 14,
            marginBottom: 12,
            borderTopWidth: hairline,
            borderTopColor: colors.border,
          }}
        >
          <Text style={{ fontWeight: '700', color: colors.text }}>Backend</Text>
          <Text style={{ color: colors.muted, marginTop: 4, fontSize: 12 }}>
            {getBackendMode() === 'cloud' ? t.backendCloud : t.backendLocal}
          </Text>
        </View>

        {[
          { label: t.privacy, href: '/privacy' },
          { label: t.terms, href: '/terms' },
          { label: t.faq, href: '/faq' },
        ].map((item) => (
          <Tap
            key={item.label}
            style={{
              paddingVertical: 14,
              borderBottomWidth: hairline,
              borderBottomColor: colors.border,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
            onPress={() => router.push(item.href as never)}
          >
            <Text style={{ fontWeight: '600', color: colors.text }}>{item.label}</Text>
            <Text style={{ color: colors.muted, fontSize: 18 }}>›</Text>
          </Tap>
        ))}
      </ScrollView>
    </Screen>
  );
}
