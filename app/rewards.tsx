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
  describeRewardReason,
  fetchRewardsBalance,
  fetchRewardsLedger,
  type RewardsEntry,
} from '../src/lib/rewards';
import { useAppStore } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';
import { isDemoMode } from '../src/lib/backendMode';

export default function RewardsScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const [balance, setBalance] = useState(0);
  const [ledger, setLedger] = useState<RewardsEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [b, list] = await Promise.all([
      fetchRewardsBalance(user?.id),
      fetchRewardsLedger(),
    ]);
    setBalance(b);
    setLedger(list);
    setLoading(false);
  }, [user?.id]);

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
          Rewards
        </Text>
        <Text style={{ marginTop: 8, color: colors.muted, fontFamily: fonts.sans, fontSize: 14 }}>
          Earn 1 point per $1 when an order is delivered. Checkout redemption comes in the next
          hardening phase.
        </Text>
        {isDemoMode() ? (
          <Text style={{ marginTop: 8, color: colors.gold, fontFamily: fonts.sansMedium, fontSize: 13 }}>
            Demo Mode — points are stored on this device only.
          </Text>
        ) : null}

        <View style={[styles.balance, { backgroundColor: colors.goldSoft }]}>
          <Text style={{ fontFamily: fonts.sansMedium, color: colors.muted, fontSize: 12 }}>
            BALANCE
          </Text>
          {loading ? (
            <ActivityIndicator color={colors.gold} style={{ marginTop: 12 }} />
          ) : (
            <Text style={{ marginTop: 8, fontSize: 40, fontFamily: fonts.display, color: colors.text }}>
              {balance}
            </Text>
          )}
          <Text style={{ marginTop: 4, color: colors.muted, fontFamily: fonts.sans, fontSize: 13 }}>
            points
          </Text>
        </View>

        <Text
          style={{
            marginTop: 28,
            marginBottom: 8,
            fontFamily: fonts.sansSemi,
            color: colors.text,
            fontSize: 16,
          }}
        >
          History
        </Text>
        {!ledger.length && !loading ? (
          <EmptyState title="No rewards activity yet" />
        ) : (
          ledger.map((e) => (
            <View key={e.id} style={[styles.row, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.sansMedium, color: colors.text }}>
                  {describeRewardReason(e.reason)}
                </Text>
                <Text style={{ marginTop: 4, color: colors.muted, fontFamily: fonts.sans, fontSize: 12 }}>
                  {new Date(e.createdAt).toLocaleString()}
                  {e.orderId ? ` · ${e.orderId}` : ''}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: fonts.sansSemi,
                  color: e.points >= 0 ? colors.softGreen : colors.danger,
                }}
              >
                {e.points >= 0 ? `+${e.points}` : e.points}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  balance: { marginTop: 20, padding: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
