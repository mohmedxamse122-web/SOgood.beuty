import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton, Tap } from '../src/components/ui';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useAppStore } from '../src/store';
import { spacing } from '../src/theme';
import { useT } from '../src/i18n';

export default function ConfirmationScreen() {
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const notifications = useAppStore((s) => s.settings.notifications);

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + 40,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: spacing.lg,
        },
      ]}
    >
      <View style={styles.mark}>
        <Text style={[styles.check, { fontFamily: fonts.display }]}>✓</Text>
      </View>
      <Text style={[styles.title, { fontFamily: fonts.display }]}>{t.orderConfirmed}</Text>
      <Text style={[styles.id, { fontFamily: fonts.sansMedium }]}>
        {t.orderHash.replace('{id}', id || 'SG-1042')}
      </Text>

      <View style={styles.note}>
        <Text style={[styles.noteText, { fontFamily: fonts.sans }]}>{t.thankYouShop}</Text>
        <Text style={[styles.noteMeta, { fontFamily: fonts.sans }]}>
          {notifications ? t.notifyOrderOn : t.notifyOrderOff}
        </Text>
      </View>

      <PrimaryButton
        label={t.trackOrder}
        onPress={() => router.replace({ pathname: '/track', params: { id: id || '' } })}
      />
      <Tap style={styles.homeLink} onPress={() => router.replace('/(tabs)/home')}>
        <Text style={[styles.homeText, { fontFamily: fonts.sansMedium }]}>
          {t.backToHome} →
        </Text>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  mark: {
    width: 64,
    height: 64,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 22,
  },
  check: { color: '#FFFFFF', fontSize: 28 },
  title: {
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
    color: '#111111',
  },
  id: {
    textAlign: 'center',
    color: '#6B6B6B',
    marginTop: 10,
    fontSize: 14,
  },
  note: {
    marginVertical: 28,
    paddingVertical: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5E5',
  },
  noteText: {
    textAlign: 'center',
    color: '#111111',
    fontSize: 15,
    lineHeight: 22,
  },
  noteMeta: {
    textAlign: 'center',
    color: '#6B6B6B',
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
  },
  homeLink: { marginTop: 20, alignSelf: 'center' },
  homeText: { color: '#111111', fontSize: 14 },
});
