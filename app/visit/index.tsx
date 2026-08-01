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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConcernGuideBlock } from '../../src/components/ConcernGuide';
import { WalletTicket } from '../../src/components/WalletTicket';
import { PrimaryButton, Tap } from '../../src/components/ui';
import {
  CLINIC_TODAY,
  HELP_NEEDS,
  HelpNeed,
  VISIT_SOURCES,
  VisitSource,
  labelForNeed,
  labelForSource,
} from '../../src/data/clinic';
import { useAppStore } from '../../src/store';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { useLang, useT } from '../../src/i18n';
import { spacing } from '../../src/theme';

type Step = 'intro' | 'source' | 'name' | 'phone' | 'need' | 'problem' | 'ticket';

const SO_DIAL = '+252';

function normalizeSomaliaLocal(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('252')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 9);
}

function isValidSomaliaLocal(local: string): boolean {
  return local.length >= 8 && local.length <= 9;
}

export default function VisitScreen() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const existing = useAppStore((s) => s.visitTicket);
  const user = useAppStore((s) => s.user);
  const claim = useAppStore((s) => s.claimFreeVisitTicket);

  const [step, setStep] = useState<Step>(existing ? 'ticket' : 'intro');
  const [source, setSource] = useState<VisitSource | null>(existing?.intake.source ?? null);
  const [name, setName] = useState(existing?.intake.name ?? '');
  const [phoneLocal, setPhoneLocal] = useState(() =>
    normalizeSomaliaLocal(existing?.intake.phone || user?.phone || '')
  );
  const [need, setNeed] = useState<HelpNeed | null>(existing?.intake.need ?? null);
  const [problem, setProblem] = useState(existing?.intake.problem ?? '');
  const ticket = useAppStore((s) => s.visitTicket);

  const progress = useMemo(() => {
    const order: Step[] = ['intro', 'source', 'name', 'phone', 'need', 'problem', 'ticket'];
    return (order.indexOf(step) + 1) / order.length;
  }, [step]);

  function sourceLabel(id: VisitSource) {
    return labelForSource(id, lang);
  }

  function needLabel(id: HelpNeed) {
    return labelForNeed(id, lang);
  }

  async function finish() {
    if (!source || !need || !name.trim() || !problem.trim() || !isValidSomaliaLocal(phoneLocal)) {
      return;
    }
    await claim({
      source,
      name: name.trim(),
      phone: `${SO_DIAL}${phoneLocal}`,
      need,
      problem: problem.trim(),
    });
    setStep('ticket');
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#FFFFFF' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
        <Tap onPress={() => router.back()} hitSlop={12} style={styles.backHit}>
          <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium, fontSize: 14 }}>
            {t.visitBack}
          </Text>
        </Tap>
        <Text style={[styles.topTitle, { fontFamily: fonts.sansSemi }]}>{t.visitTitle}</Text>
        <View style={{ width: 56 }} />
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingTop: 28,
          paddingBottom: insets.bottom + 48,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 'intro' && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.visitIntroTitle}</Text>
            <Text style={[styles.body, { fontFamily: fonts.sans }]}>{t.visitIntroBody}</Text>
            <View style={styles.freeNote}>
              <Text style={[styles.freeTitle, { fontFamily: fonts.sansSemi }]}>
                {t.visitFreeBadge}
              </Text>
              <Text style={[styles.freeHint, { fontFamily: fonts.sans }]}>{t.visitFreeHint}</Text>
            </View>
            <PrimaryButton label={t.visitStart} onPress={() => setStep('source')} />
            {!!existing && (
              <Tap style={{ marginTop: 18 }} onPress={() => setStep('ticket')}>
                <Text style={[styles.link, { fontFamily: fonts.sansMedium }]}>
                  {t.visitSeeTicket} →
                </Text>
              </Tap>
            )}
          </View>
        )}

        {step === 'source' && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.visitSourceQ}</Text>
            <Text style={[styles.body, { fontFamily: fonts.sans }]}>{t.visitSourceHint}</Text>
            <View style={{ gap: 8 }}>
              {VISIT_SOURCES.map((s) => {
                const active = source === s.id;
                return (
                  <Tap
                    key={s.id}
                    onPress={() => {
                      setSource(s.id);
                      setTimeout(() => setStep('name'), 120);
                    }}
                    style={[styles.choice, active && styles.choiceOn]}
                  >
                    <Text
                      style={{
                        color: active ? '#FFFFFF' : '#111111',
                        fontFamily: fonts.sansSemi,
                        fontSize: 15,
                      }}
                    >
                      {sourceLabel(s.id)}
                    </Text>
                  </Tap>
                );
              })}
            </View>
          </View>
        )}

        {step === 'name' && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.visitNameQ}</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t.visitNamePlaceholder}
              placeholderTextColor="#9A9A9A"
              autoFocus
              style={[styles.input, { fontFamily: fonts.sans }]}
            />
            <PrimaryButton
              label={t.continue}
              disabled={name.trim().length < 2}
              onPress={() => setStep('phone')}
            />
          </View>
        )}

        {step === 'phone' && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.phoneEnterTitle}</Text>
            <Text style={[styles.body, { fontFamily: fonts.sans }]}>{t.phoneConsent}</Text>
            <View style={styles.phoneRow}>
              <View style={styles.countryChip}>
                <Image
                  source={require('../../assets/flags/somalia.png')}
                  style={styles.flagImg}
                  resizeMode="cover"
                />
                <Text style={{ fontFamily: fonts.sansSemi, fontSize: 15 }}>{SO_DIAL}</Text>
              </View>
              <TextInput
                value={phoneLocal}
                onChangeText={(v) => setPhoneLocal(normalizeSomaliaLocal(v))}
                placeholder={t.phoneMobilePlaceholder}
                placeholderTextColor="#9A9A9A"
                keyboardType="phone-pad"
                autoFocus
                style={[styles.phoneInput, { fontFamily: fonts.sans }]}
              />
            </View>
            <Text style={{ color: '#6B6B6B', fontFamily: fonts.sans, fontSize: 12, marginBottom: 20 }}>
              {t.phoneSomaliaLabel} · {SO_DIAL}
            </Text>
            <PrimaryButton
              label={t.continue}
              disabled={!isValidSomaliaLocal(phoneLocal)}
              onPress={() => setStep('need')}
            />
          </View>
        )}

        {step === 'need' && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.visitNeedQ}</Text>
            <View style={{ gap: 8 }}>
              {HELP_NEEDS.map((n) => {
                const active = need === n.id;
                return (
                  <Tap
                    key={n.id}
                    onPress={() => {
                      setNeed(n.id);
                      setTimeout(() => setStep('problem'), 120);
                    }}
                    style={[styles.choice, active && styles.choiceOn]}
                  >
                    <Text
                      style={{
                        color: active ? '#FFFFFF' : '#111111',
                        fontFamily: fonts.sansSemi,
                        fontSize: 15,
                      }}
                    >
                      {needLabel(n.id)}
                    </Text>
                  </Tap>
                );
              })}
            </View>
          </View>
        )}

        {step === 'problem' && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.visitProblemQ}</Text>
            <Text style={[styles.body, { fontFamily: fonts.sans }]}>{t.visitProblemHint}</Text>
            <TextInput
              value={problem}
              onChangeText={setProblem}
              placeholder={t.visitProblemPlaceholder}
              placeholderTextColor="#9A9A9A"
              multiline
              textAlignVertical="top"
              autoFocus
              style={[styles.input, styles.area, { fontFamily: fonts.sans }]}
            />
            <PrimaryButton
              label={t.visitGetTicket}
              disabled={problem.trim().length < 8}
              onPress={finish}
            />
          </View>
        )}

        {step === 'ticket' && ticket && (
          <View>
            <Text style={[styles.h1, { fontFamily: fonts.display }]}>{t.visitTicketReady}</Text>
            <Text style={[styles.body, { fontFamily: fonts.sans }]}>
              {t.visitTicketHello.replace('{name}', ticket.intake.name)}
            </Text>
            <Text style={[styles.afternoon, { fontFamily: fonts.sansMedium }]}>
              {t.visitAfternoonNote}
            </Text>

            <WalletTicket ticket={ticket} />
            <ConcernGuideBlock need={ticket.intake.need} />

            <Text style={[styles.sectionLabel, { fontFamily: fonts.sansMedium }]}>
              {t.visitDoctorBoard}
            </Text>
            <View style={styles.board}>
              <Row label={t.visitSession} value={CLINIC_TODAY.session} fonts={fonts} />
              <Row label={t.visitArrives} value={CLINIC_TODAY.arrives} fonts={fonts} />
              <Row label={t.visitLeaves} value={CLINIC_TODAY.leaves} fonts={fonts} />
              <Row
                label={t.visitWaiting}
                value={String(CLINIC_TODAY.waitingNow)}
                fonts={fonts}
              />
              <Row label={t.visitRoom} value={CLINIC_TODAY.room} fonts={fonts} last />
            </View>

            <Text style={[styles.exam, { fontFamily: fonts.sans }]}>{t.visitExamNote}</Text>

            <View style={{ marginTop: 28 }}>
              <PrimaryButton
                label={t.visitBackHome}
                onPress={() => router.replace('/(tabs)/home')}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({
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
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={{ color: '#6B6B6B', fontFamily: fonts.sans, fontSize: 13 }}>{label}</Text>
      <Text
        style={{
          color: '#111111',
          fontFamily: fonts.sansSemi,
          fontSize: 14,
          textAlign: 'right',
          maxWidth: '58%',
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backHit: { minWidth: 56 },
  topTitle: { fontSize: 13, letterSpacing: 0.4, color: '#111111' },
  progressTrack: { height: 2, width: '100%', backgroundColor: '#EFEFEF' },
  progressFill: { height: 2, backgroundColor: '#111111' },
  h1: { fontSize: 34, lineHeight: 40, marginBottom: 12, color: '#111111' },
  body: { fontSize: 15, lineHeight: 23, marginBottom: 24, color: '#6B6B6B' },
  freeNote: {
    paddingVertical: 18,
    marginBottom: 24,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5E5',
  },
  freeTitle: { fontSize: 14, color: '#111111' },
  freeHint: { marginTop: 6, fontSize: 13, lineHeight: 19, color: '#6B6B6B' },
  choice: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5E5',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  choiceOn: {
    backgroundColor: '#111111',
    borderColor: '#111111',
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    paddingHorizontal: 0,
    paddingVertical: 14,
    fontSize: 17,
    marginBottom: 24,
    color: '#111111',
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    alignItems: 'stretch',
  },
  countryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F3F3',
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  flagImg: {
    width: 28,
    height: 20,
    borderRadius: 2,
    backgroundColor: '#4189DD',
  },
  phoneInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#111111',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111111',
  },
  area: { minHeight: 120, paddingTop: 14, borderWidth: 0, borderBottomWidth: 1 },
  link: { color: '#111111', fontSize: 14, textAlign: 'center' },
  afternoon: {
    color: '#111111',
    fontSize: 13,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 32,
    marginBottom: 8,
    color: '#6B6B6B',
  },
  board: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
    marginBottom: 20,
  },
  row: {
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  exam: { fontSize: 15, lineHeight: 23, color: '#111111' },
});
