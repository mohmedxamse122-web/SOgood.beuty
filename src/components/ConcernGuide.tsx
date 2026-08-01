import { StyleSheet, Text, View } from 'react-native';
import type { HelpNeed } from '../data/clinic';
import { guideFor, tipText } from '../data/concernGuide';
import { useBrandFonts } from '../theme/FontProvider';
import { useThemeColors } from '../theme/ThemeContext';
import { useLang, useT } from '../i18n';

export function ConcernGuideBlock({ need }: { need: HelpNeed }) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const lang = useLang();
  const t = useT();
  const guide = guideFor(need);

  return (
    <View style={styles.wrap}>
      <Text style={[styles.eyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
        {t.concernGuideEyebrow}
      </Text>
      <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>
        {tipText(guide.title, lang)}
      </Text>
      {guide.tips.map((tip, i) => (
        <View key={i} style={[styles.tipRow, { borderBottomColor: colors.border }]}>
          <Text style={[styles.num, { color: colors.muted, fontFamily: fonts.sansSemi }]}>
            {String(i + 1).padStart(2, '0')}
          </Text>
          <Text style={[styles.tip, { color: colors.text, fontFamily: fonts.sans }]}>
            {tipText(tip, lang)}
          </Text>
        </View>
      ))}
      <Text style={[styles.shelf, { color: colors.muted, fontFamily: fonts.sans }]}>
        {tipText(guide.shelf, lang)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 28 },
  eyebrow: { fontSize: 11, letterSpacing: 2, marginBottom: 8 },
  title: { fontSize: 26, lineHeight: 32, marginBottom: 16 },
  tipRow: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  num: { fontSize: 12, letterSpacing: 1, paddingTop: 2 },
  tip: { flex: 1, fontSize: 15, lineHeight: 22 },
  shelf: { marginTop: 18, fontSize: 14, lineHeight: 21 },
});
