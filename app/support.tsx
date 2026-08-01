import { Linking, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { Screen, Tap } from '../src/components/ui';
import { colors, spacing } from '../src/theme';
import { useT } from '../src/i18n';

export default function SupportScreen() {
  const t = useT();

  const OPTIONS = [
    {
      label: t.whatsapp,
      sub: t.chatWithUs,
      action: () => Linking.openURL('https://wa.me/10000000000'),
    },
    {
      label: t.phoneCall,
      sub: t.talkToSupport,
      action: () => Linking.openURL('tel:+10000000000'),
    },
    {
      label: t.email,
      sub: 'hello@sogood.beauty',
      action: () => Linking.openURL('mailto:hello@sogood.beauty'),
    },
    {
      label: t.faq,
      sub: t.commonQuestions,
      action: () => router.push('/faq'),
    },
  ];

  return (
    <Screen>
      <Text style={styles.title}>{t.supportTitle}</Text>
      <Text style={styles.sub}>{t.supportSubtitle}</Text>
      {OPTIONS.map((o) => (
        <Tap key={o.label} style={styles.row} onPress={o.action}>
          <Text style={styles.label}>{o.label}</Text>
          <Text style={styles.meta}>{o.sub}</Text>
        </Tap>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { color: colors.muted, marginBottom: spacing.lg, marginTop: 4 },
  row: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 8,
  },
  label: { fontWeight: '700', color: colors.text },
  meta: { color: colors.muted, marginTop: 2 },
});
