import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { formatMinutes, getDeskStatus } from '../lib/clinicStatus';
import { useAppStore } from '../store';
import { useBrandFonts } from '../theme/FontProvider';
import { useT } from '../i18n';
import { Tap } from './ui';

type Props = {
  /** Dark glass bar for use inside the hero */
  embedded?: boolean;
};

/** Live clinic pulse — shop apps don’t have this */
export function DeskStrip({ embedded }: Props) {
  const fonts = useBrandFonts();
  const t = useT();
  const ticket = useAppStore((s) => s.visitTicket);
  const [desk, setDesk] = useState(getDeskStatus);

  useEffect(() => {
    const id = setInterval(() => setDesk(getDeskStatus()), 30_000);
    return () => clearInterval(id);
  }, []);

  const statusLabel =
    desk.labelKey === 'deskOpen'
      ? t.deskOpen
      : desk.labelKey === 'deskSoon'
        ? t.deskSoon.replace('{time}', formatMinutes(desk.minutesUntil))
        : t.deskClosed;

  const ink = embedded ? '#FFFFFF' : '#111111';
  const mute = embedded ? 'rgba(255,255,255,0.65)' : '#6B6B6B';

  return (
    <Tap
      onPress={() => router.push('/visit')}
      style={[
        styles.wrap,
        embedded
          ? styles.wrapEmbedded
          : { backgroundColor: '#FFFFFF', borderBottomColor: '#E5E5E5', borderBottomWidth: StyleSheet.hairlineWidth },
      ]}
    >
      <View style={styles.left}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor: desk.isOpen
                  ? embedded
                    ? '#FFFFFF'
                    : '#111111'
                  : embedded
                    ? 'rgba(255,255,255,0.35)'
                    : '#D0D0D0',
              },
            ]}
          />
          <Text style={[styles.status, { color: ink, fontFamily: fonts.sansSemi }]}>
            {statusLabel}
          </Text>
        </View>
        <Text style={[styles.meta, { color: mute, fontFamily: fonts.sans }]}>
          {desk.isOpen
            ? t.deskWaiting.replace('{n}', String(desk.waitingNow))
            : `${desk.arrives}–${desk.leaves}`}
        </Text>
      </View>

      <View style={styles.right}>
        {ticket ? (
          <>
            <Text style={[styles.code, { color: ink, fontFamily: fonts.display }]}>
              {ticket.code}
            </Text>
            <Text style={[styles.cta, { color: mute, fontFamily: fonts.sansMedium }]}>
              {t.myTicket} ›
            </Text>
          </>
        ) : (
          <View style={[styles.pill, embedded ? styles.pillOnDark : styles.pillOnLight]}>
            <Text
              style={[
                styles.pillText,
                {
                  color: embedded ? '#111111' : '#FFFFFF',
                  fontFamily: fonts.sansSemi,
                },
              ]}
            >
              {t.getTicketShort}
            </Text>
          </View>
        )}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  wrapEmbedded: {
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.14)',
  },
  left: { flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  status: { fontSize: 13 },
  meta: { marginTop: 3, fontSize: 12, lineHeight: 16 },
  right: { alignItems: 'flex-end' },
  code: { fontSize: 22, letterSpacing: 0.5 },
  cta: { marginTop: 2, fontSize: 12 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pillOnDark: { backgroundColor: '#FFFFFF' },
  pillOnLight: { backgroundColor: '#111111' },
  pillText: { fontSize: 12, letterSpacing: 0.2 },
});
