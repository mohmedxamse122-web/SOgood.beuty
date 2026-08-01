import { Share, StyleSheet, Text, View } from 'react-native';
import type { VisitTicket } from '../data/clinic';
import { labelForNeed } from '../data/clinic';
import { getDeskStatus, formatMinutes } from '../lib/clinicStatus';
import { useBrandFonts } from '../theme/FontProvider';
import { useLang, useT } from '../i18n';
import { Tap } from './ui';

type Props = {
  ticket: VisitTicket;
  compact?: boolean;
  onPress?: () => void;
};

/** Signature artifact — feels like a real desk stub, not an order receipt */
export function WalletTicket({ ticket, compact, onPress }: Props) {
  const fonts = useBrandFonts();
  const t = useT();
  const lang = useLang();
  const desk = getDeskStatus();

  async function shareTicket() {
    try {
      await Share.share({
        message: `${t.shareTicketMsg
          .replace('{code}', ticket.code)
          .replace('{name}', ticket.intake.name)
          .replace('{pos}', String(ticket.position))}`,
      });
    } catch {
      // user cancelled
    }
  }

  const body = (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.topRow}>
        <Text style={[styles.free, { fontFamily: fonts.sansMedium }]}>{t.visitTicketFree}</Text>
        <View style={[styles.pill, desk.isOpen ? styles.pillOpen : styles.pillClosed]}>
          <Text style={[styles.pillText, { fontFamily: fonts.sansSemi }]}>
            {desk.isOpen ? t.deskOpenShort : t.deskClosedShort}
          </Text>
        </View>
      </View>

      <Text style={[styles.code, { fontFamily: fonts.display }]}>{ticket.code}</Text>
      <Text style={[styles.pos, { fontFamily: fonts.sans }]}>
        {t.visitTicketPos
          .replace('{pos}', String(ticket.position))
          .replace('{ahead}', String(ticket.waitingAhead))}
      </Text>

      {!compact && (
        <>
          <View style={styles.rule} />
          <Text style={[styles.meta, { fontFamily: fonts.sans }]}>
            {ticket.intake.name} · {labelForNeed(ticket.intake.need, lang)}
            {ticket.intake.phone ? ` · ${ticket.intake.phone}` : ''}
          </Text>
          <Text style={[styles.meta, { fontFamily: fonts.sans, marginTop: 4 }]} numberOfLines={2}>
            {ticket.intake.problem}
          </Text>
          <Text style={[styles.timing, { fontFamily: fonts.sansMedium }]}>
            {desk.isOpen
              ? t.deskClosesIn.replace('{time}', formatMinutes(desk.minutesUntil))
              : t.deskOpensIn.replace('{time}', formatMinutes(desk.minutesUntil))}
          </Text>
          <Tap onPress={shareTicket} style={styles.shareBtn}>
            <Text style={[styles.shareText, { fontFamily: fonts.sansSemi }]}>{t.shareTicket}</Text>
          </Tap>
        </>
      )}

      {/* Tear edge */}
      <View style={styles.tearRow}>
        {Array.from({ length: 14 }).map((_, i) => (
          <View key={i} style={styles.tearDot} />
        ))}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Tap onPress={onPress} style={{ alignSelf: 'stretch' }}>
        {body}
      </Tap>
    );
  }
  return body;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    overflow: 'hidden',
  },
  cardCompact: {
    paddingBottom: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  free: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pillOpen: { backgroundColor: 'rgba(255,255,255,0.14)' },
  pillClosed: { backgroundColor: 'rgba(255,255,255,0.08)' },
  pillText: {
    color: '#FFFFFF',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  code: {
    color: '#FFFFFF',
    fontSize: 44,
    marginTop: 10,
    letterSpacing: 1,
  },
  pos: {
    color: 'rgba(255,255,255,0.72)',
    marginTop: 6,
    fontSize: 14,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: 14,
  },
  meta: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    lineHeight: 19,
  },
  timing: {
    color: '#FFFFFF',
    marginTop: 14,
    fontSize: 13,
  },
  shareBtn: {
    marginTop: 16,
    alignSelf: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.45)',
    paddingBottom: 2,
  },
  shareText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  tearRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginHorizontal: -6,
  },
  tearDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
});
