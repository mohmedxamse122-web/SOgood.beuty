import { useEffect } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HELPER_STEPS } from '../helper/steps';
import { useAppStore } from '../store';
import { useBrandFonts } from '../theme/FontProvider';
import { useThemeColors } from '../theme/ThemeContext';
import { useT } from '../i18n';
import { Tap } from './ui';

/** Floating path helper — points people through the app */
export function AppHelper() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();

  const open = useAppStore((s) => s.helperOpen);
  const stepIndex = useAppStore((s) => s.helperStep);
  const next = useAppStore((s) => s.nextHelperStep);
  const skip = useAppStore((s) => s.skipHelper);
  const complete = useAppStore((s) => s.completeHelper);

  const step = HELPER_STEPS[stepIndex] ?? HELPER_STEPS[0];
  const isLast = stepIndex >= HELPER_STEPS.length - 1;
  const total = HELPER_STEPS.length;

  useEffect(() => {
    if (!open || !step?.href) return;
    try {
      router.push(step.href as never);
    } catch {
      /* ignore navigation races */
    }
  }, [open, step?.id, step?.href]);

  if (!open || !step) return null;

  const title = t[step.titleKey];
  const body = t[step.bodyKey];
  const hint = t[step.hintKey];

  return (
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.root} pointerEvents="box-none">
        <View style={styles.dim} />

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.bg,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          <View style={styles.topRow}>
            <Text
              style={[
                styles.badge,
                { color: colors.bg, backgroundColor: colors.accent, fontFamily: fonts.sansSemi },
              ]}
            >
              {t.helperName}
            </Text>
            <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium, fontSize: 12 }}>
              {stepIndex + 1}/{total}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>{title}</Text>
          <Text style={[styles.body, { color: colors.muted, fontFamily: fonts.sans }]}>{body}</Text>

          <View style={[styles.hint, { borderColor: colors.border, backgroundColor: colors.accentSoft }]}>
            <Text style={{ color: colors.text, fontFamily: fonts.sansSemi, fontSize: 13 }}>{hint}</Text>
          </View>

          <View style={styles.actions}>
            <Tap onPress={skip} hitSlop={10} style={styles.skipBtn}>
              <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium }}>{t.helperSkip}</Text>
            </Tap>
            <Tap
              onPress={() => {
                if (isLast) {
                  complete();
                  router.replace('/(tabs)/home');
                } else {
                  next();
                }
              }}
              style={[styles.nextBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={{ color: colors.bg, fontFamily: fonts.sansSemi }}>
                {isLast ? t.helperDone : t.helperNext}
              </Text>
            </Tap>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  card: {
    borderTopWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  badge: {
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  title: { fontSize: 28, lineHeight: 34, marginBottom: 8 },
  body: { fontSize: 15, lineHeight: 22, marginBottom: 14 },
  hint: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  skipBtn: { paddingVertical: 14, paddingHorizontal: 4 },
  nextBtn: {
    flex: 1,
    maxWidth: 220,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
});
