import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, Tap } from '../src/components/ui';
import {
  fetchInbox,
  markAllNotificationsRead,
  markNotificationRead,
  type InboxNotification,
} from '../src/lib/notificationInbox';
import { openNotificationDeepLink } from '../src/lib/notifications';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';
import { isDemoMode } from '../src/lib/backendMode';

export default function NotificationsScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<InboxNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const list = await fetchInbox();
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top + 12 }]}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 48 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <Tap onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium }}>{t.visitBack}</Text>
        </Tap>
        <Text style={{ marginTop: 12, fontSize: 34, fontFamily: fonts.display, color: colors.text }}>
          {t.notifications}
        </Text>
        {isDemoMode() ? (
          <Text style={{ marginTop: 8, color: colors.muted, fontFamily: fonts.sans, fontSize: 13 }}>
            Demo Mode — inbox is local. No real push delivery.
          </Text>
        ) : null}

        <Tap
          onPress={() => void markAllNotificationsRead().then(refresh)}
          style={{ alignSelf: 'flex-start', marginTop: 12, marginBottom: 8 }}
        >
          <Text style={{ color: colors.gold, fontFamily: fonts.sansSemi, fontSize: 13 }}>
            Mark all read
          </Text>
        </Tap>

        {loading && !items.length ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: 40 }} />
        ) : !items.length ? (
          <EmptyState title="No notifications yet" actionLabel={t.browseProducts} onAction={() => router.push('/(tabs)/home')} />
        ) : (
          items.map((n) => (
            <Tap
              key={n.id}
              style={[styles.row, { borderBottomColor: colors.border, opacity: n.readAt ? 0.7 : 1 }]}
              onPress={() => {
                void markNotificationRead(n.id).then(refresh);
                openNotificationDeepLink({
                  ...(n.data || {}),
                  orderId: n.orderId || (n.data.orderId as string | undefined),
                  screen: (n.data.screen as string) || (n.orderId ? 'track' : 'notifications'),
                });
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.sansSemi, color: colors.text, fontSize: 15 }}>
                  {!n.readAt ? '● ' : ''}
                  {n.title}
                </Text>
                <Text style={{ marginTop: 4, color: colors.muted, fontFamily: fonts.sans, fontSize: 13 }}>
                  {n.body}
                </Text>
                <Text style={{ marginTop: 6, color: colors.gold, fontFamily: fonts.sans, fontSize: 11 }}>
                  {new Date(n.createdAt).toLocaleString()} · {n.type}
                </Text>
              </View>
            </Tap>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: { paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
});
