import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Tap } from '../../src/components/ui';
import { WalletTicket } from '../../src/components/WalletTicket';
import { getDeskStatus } from '../../src/lib/clinicStatus';
import { useAppStore } from '../../src/store';
import { spacing } from '../../src/theme';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useT } from '../../src/i18n';

type LinkItem =
  | { label: string; href: string; icon: keyof typeof Ionicons.glyphMap }
  | { label: string; action: 'helper'; icon: keyof typeof Ionicons.glyphMap };

function initialsFor(name?: string | null) {
  if (!name?.trim()) return 'SG';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ProfileScreen() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const ticket = useAppStore((s) => s.visitTicket);
  const logout = useAppStore((s) => s.logout);
  const openHelper = useAppStore((s) => s.openHelper);
  const desk = getDeskStatus();

  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, rise]);

  const deskLinks: LinkItem[] = [
    { label: t.visitCta, href: '/visit', icon: 'ticket-outline' },
    { label: t.deskTabTitle, href: '/(tabs)/desk', icon: 'time-outline' },
    { label: t.helperRestart, action: 'helper', icon: 'sparkles-outline' },
  ];

  const shopLinks: LinkItem[] = [
    { label: t.orderHistory, href: '/(tabs)/orders', icon: 'receipt-outline' },
    { label: t.notifications, href: '/notifications', icon: 'notifications-outline' },
    { label: 'Rewards', href: '/rewards', icon: 'gift-outline' },
    { label: t.savedItems, href: '/(tabs)/wishlist', icon: 'heart-outline' },
    { label: t.savedAddresses, href: '/addresses', icon: 'location-outline' },
  ];

  const accountLinks: LinkItem[] = [
    { label: t.personalInfo, href: '/edit-profile', icon: 'person-outline' },
    { label: t.settings, href: '/settings', icon: 'settings-outline' },
    { label: t.support, href: '/support', icon: 'chatbubble-ellipses-outline' },
  ];

  function onLink(item: LinkItem) {
    if ('action' in item && item.action === 'helper') {
      openHelper();
      return;
    }
    if ('href' in item) router.push(item.href as never);
  }

  function LinkGroup({ title, items }: { title: string; items: LinkItem[] }) {
    return (
      <View style={styles.group}>
        <Text style={[styles.groupTitle, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          {title}
        </Text>
        {items.map((item, i) => (
          <Tap
            key={item.label}
            style={[
              styles.row,
              {
                borderBottomColor: colors.border,
                borderBottomWidth: i === items.length - 1 ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
            onPress={() => onLink(item)}
          >
            <View style={styles.rowLeft}>
              <Ionicons name={item.icon} size={18} color={colors.text} />
              <Text style={[styles.rowText, { color: colors.text, fontFamily: fonts.sans }]}>
                {item.label}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </Tap>
        ))}
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: spacing.lg,
          paddingBottom: 48,
        }}
      >
        <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
          <Text style={[styles.eyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
            SO GOOD
          </Text>
          <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>
            {t.account}
          </Text>

          {/* Identity */}
          <View style={styles.identity}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.mono} />
            ) : (
              <View style={[styles.mono, { backgroundColor: '#111111' }]}>
                <Text style={[styles.monoText, { fontFamily: fonts.sansBold }]}>
                  {initialsFor(user?.name)}
                </Text>
              </View>
            )}
            <View style={styles.identityCopy}>
              <Text style={[styles.name, { color: colors.text, fontFamily: fonts.sansSemi }]}>
                {user?.name || t.guest}
              </Text>
              <Text style={[styles.meta, { color: colors.muted, fontFamily: fonts.sans }]}>
                {user?.email || t.notSignedIn}
              </Text>
              {!!user?.phone && (
                <Text style={[styles.meta, { color: colors.muted, fontFamily: fonts.sans }]}>
                  {user.phone}
                </Text>
              )}
              {user ? (
                <Tap onPress={() => router.push('/rewards')}>
                  <Text style={[styles.meta, { color: colors.gold, fontFamily: fonts.sansMedium }]}>
                    {(user.points ?? 0).toLocaleString()} rewards points →
                  </Text>
                </Tap>
              ) : null}
            </View>
          </View>

          {!user ? (
            <Tap
              style={styles.signInBtn}
              onPress={() => router.push('/login')}
            >
              <Text style={[styles.signInText, { fontFamily: fonts.sansSemi }]}>{t.logIn}</Text>
            </Tap>
          ) : (
            <Tap
              style={styles.signInBtn}
              onPress={() => router.push('/edit-profile')}
            >
              <Text style={[styles.signInText, { fontFamily: fonts.sansSemi }]}>{t.editProfile}</Text>
            </Tap>
          )}

          {/* Desk moment */}
          <View style={styles.deskBlock}>
            <View style={styles.deskHead}>
              <Text style={[styles.deskEyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
                {t.deskNote}
              </Text>
              <Text
                style={[
                  styles.deskStatus,
                  { color: colors.text, fontFamily: fonts.sansSemi },
                ]}
              >
                {desk.isOpen ? t.deskOpenShort : t.deskClosedShort}
              </Text>
            </View>

            {ticket ? (
              <WalletTicket ticket={ticket} compact onPress={() => router.push('/visit')} />
            ) : (
              <Tap style={styles.emptyDesk} onPress={() => router.push('/visit')}>
                <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: fonts.sansSemi }]}>
                  {t.getTicketShort}
                </Text>
                <Text style={[styles.emptyBody, { fontFamily: fonts.sans }]}>
                  {t.deskTabLead}
                </Text>
                <Text style={[styles.emptyCta, { fontFamily: fonts.sansSemi }]}>
                  {t.visitCta} →
                </Text>
              </Tap>
            )}
          </View>

          <LinkGroup title={t.profileSectionDesk} items={deskLinks} />
          <LinkGroup title={t.profileSectionShop} items={shopLinks} />
          <LinkGroup title={t.profileSectionAccount} items={accountLinks} />

          <Tap
            style={[styles.adminRow, { borderColor: colors.border }]}
            onPress={() => router.push('/admin')}
          >
            <Text style={[styles.adminText, { color: colors.muted, fontFamily: fonts.sans }]}>
              {t.adminTitle}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={colors.muted} />
          </Tap>

          {user ? (
            <Tap
              style={styles.logout}
              onPress={() => {
                logout();
                router.replace('/(tabs)/home');
              }}
            >
              <Text style={{ color: colors.danger, fontFamily: fonts.sansMedium }}>{t.logOut}</Text>
            </Tap>
          ) : null}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2.4,
    marginBottom: 6,
  },
  title: {
    fontSize: 38,
    lineHeight: 44,
    marginBottom: 26,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  mono: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  monoText: {
    color: '#FFFFFF',
    fontSize: 20,
    letterSpacing: 1,
  },
  identityCopy: { flex: 1 },
  name: { fontSize: 18 },
  meta: { marginTop: 3, fontSize: 13 },
  signInBtn: {
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  signInText: {
    color: '#FFFFFF',
    fontSize: 13,
    letterSpacing: 0.3,
  },
  deskBlock: {
    marginTop: 28,
    marginBottom: 8,
  },
  deskHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  deskEyebrow: {
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  deskStatus: {
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  emptyDesk: {
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingVertical: 22,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  emptyBody: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.65)',
  },
  emptyCta: {
    marginTop: 16,
    color: '#FFFFFF',
    fontSize: 13,
  },
  group: {
    marginTop: 28,
  },
  groupTitle: {
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  row: {
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowText: { fontSize: 15 },
  adminRow: {
    marginTop: 28,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adminText: { fontSize: 13 },
  logout: {
    marginTop: 8,
    paddingVertical: 16,
  },
});
