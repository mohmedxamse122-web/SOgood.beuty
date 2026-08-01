import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConcernGuideBlock } from '../../src/components/ConcernGuide';
import { WalletTicket } from '../../src/components/WalletTicket';
import { PrimaryButton, Tap } from '../../src/components/ui';
import { CLINIC_TODAY } from '../../src/data/clinic';
import { formatMinutes, getDeskStatus } from '../../src/lib/clinicStatus';
import { useAppStore } from '../../src/store';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { useT } from '../../src/i18n';
import { spacing } from '../../src/theme';

/** Center tab — clinic desk, not another shop grid */
export default function DeskTab() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const ticket = useAppStore((s) => s.visitTicket);
  const [desk, setDesk] = useState(getDeskStatus);
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    const id = setInterval(() => setDesk(getDeskStatus()), 20_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 560,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, rise]);

  const statusLabel = desk.isOpen
    ? t.deskOpen
    : desk.labelKey === 'deskSoon'
      ? t.deskSoon.replace('{time}', formatMinutes(desk.minutesUntil))
      : t.deskClosed;

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: 56,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            paddingHorizontal: spacing.lg,
            opacity: fade,
            transform: [{ translateY: rise }],
          }}
        >
          <Text style={[styles.eyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
            {t.deskTabEyebrow}
          </Text>
          <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>
            {t.deskTabTitle}
          </Text>
          <Text style={[styles.lead, { color: colors.muted, fontFamily: fonts.sans }]}>
            {t.deskTabLead}
          </Text>
        </Animated.View>

        {/* Live pulse — editorial, not a dashboard card */}
        <Animated.View style={[styles.pulse, { opacity: fade }]}>
          <View style={styles.pulseTop}>
            <View
              style={[
                styles.dot,
                { backgroundColor: desk.isOpen ? '#111111' : '#C8C8C8' },
              ]}
            />
            <Text style={[styles.pulseStatus, { fontFamily: fonts.sansSemi }]}>{statusLabel}</Text>
          </View>
          <Text style={[styles.pulseMeta, { fontFamily: fonts.sans }]}>
            {desk.isOpen
              ? t.deskWaiting.replace('{n}', String(desk.waitingNow))
              : `${CLINIC_TODAY.arrives}–${CLINIC_TODAY.leaves} · ${CLINIC_TODAY.room}`}
          </Text>
        </Animated.View>

        <View style={styles.board}>
          <BoardRow
            label={t.visitSession}
            value={`${CLINIC_TODAY.arrives}–${CLINIC_TODAY.leaves}`}
            fonts={fonts}
          />
          <BoardRow
            label={t.visitWaiting}
            value={desk.isOpen ? String(desk.waitingNow) : '—'}
            fonts={fonts}
          />
          <BoardRow label={t.visitRoom} value={CLINIC_TODAY.room} fonts={fonts} last />
        </View>

        <Text
          style={[
            styles.ritual,
            { color: colors.muted, fontFamily: fonts.sans, paddingHorizontal: spacing.lg },
          ]}
        >
          {t.deskRitual}
        </Text>

        <View style={{ paddingHorizontal: spacing.lg, marginTop: 28 }}>
          {ticket ? (
            <>
              <WalletTicket ticket={ticket} onPress={() => router.push('/visit')} />
              <ConcernGuideBlock need={ticket.intake.need} />
            </>
          ) : (
            <>
              <PrimaryButton label={t.visitGetTicket} onPress={() => router.push('/visit')} />
              <Tap onPress={() => router.push('/visit')} style={styles.howLink}>
                <Text style={[styles.howText, { fontFamily: fonts.sansMedium }]}>
                  {t.deskHowItWorks} →
                </Text>
              </Tap>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function BoardRow({
  label,
  value,
  fonts,
  last,
}: {
  label: string;
  value: string;
  fonts: ReturnType<typeof useBrandFonts>;
  last?: boolean;
}) {
  return (
    <View style={[styles.boardRow, !last && styles.boardRowBorder]}>
      <Text style={[styles.boardLabel, { fontFamily: fonts.sans }]}>{label}</Text>
      <Text style={[styles.boardValue, { fontFamily: fonts.sansSemi }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 11, letterSpacing: 2.4 },
  title: { fontSize: 38, marginTop: 10, lineHeight: 44 },
  lead: { marginTop: 12, fontSize: 15, lineHeight: 23, maxWidth: 340 },
  pulse: {
    marginTop: 28,
    marginHorizontal: spacing.lg,
    paddingVertical: 20,
    paddingHorizontal: 18,
    backgroundColor: '#111111',
  },
  pulseTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pulseStatus: { color: '#FFFFFF', fontSize: 16 },
  pulseMeta: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    lineHeight: 18,
  },
  board: {
    marginTop: 8,
    marginHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  boardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  boardRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  boardLabel: { fontSize: 13, color: '#6B6B6B' },
  boardValue: { fontSize: 14, color: '#111111' },
  ritual: { marginTop: 22, fontSize: 14, lineHeight: 22, maxWidth: 360 },
  howLink: { marginTop: 18, alignSelf: 'flex-start' },
  howText: { fontSize: 13, color: '#111111', letterSpacing: 0.2 },
});
