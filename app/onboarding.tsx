import { useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Tap } from '../src/components/ui';
import { useAppStore } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useT } from '../src/i18n';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<{ title: string; body: string; image: string }>>(null);
  const [index, setIndex] = useState(0);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const pages = useMemo(
    () => [
      {
        title: t.onboarding1Title,
        body: t.onboarding1Body,
        image:
          'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=80',
      },
      {
        title: t.onboarding2Title,
        body: t.onboarding2Body,
        image:
          'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=80',
      },
      {
        title: t.onboarding3Title,
        body: t.onboarding3Body,
        image:
          'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=80',
      },
    ],
    [t]
  );

  const last = index === pages.length - 1;

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  function finish(to: '/signup' | '/login' | '/(tabs)/home') {
    setOnboarded();
    router.replace(to);
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#111' }}>
      <FlatList
        ref={listRef}
        data={pages}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 60 }}
        renderItem={({ item }) => (
          <View style={{ width, height }}>
            <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <LinearGradient
              colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0.9)']}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                styles.copy,
                { paddingBottom: insets.bottom + 150, paddingTop: insets.top + 24 },
              ]}
            >
              <Text style={[styles.brand, { fontFamily: fonts.sansSemi }]}>SO GOOD</Text>
              <View style={{ flex: 1 }} />
              <Text style={[styles.title, { fontFamily: fonts.display }]}>{item.title}</Text>
              <Text style={[styles.body, { fontFamily: fonts.sans }]}>{item.body}</Text>
            </View>
          </View>
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.dots}>
          {pages.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === index ? '#FFFFFF' : 'rgba(255,255,255,0.35)' },
              ]}
            />
          ))}
        </View>
        <Tap
          style={styles.cta}
          onPress={() => {
            if (!last) {
              listRef.current?.scrollToIndex({ index: index + 1, animated: true });
              return;
            }
            finish('/(tabs)/home');
          }}
        >
          <Text style={[styles.ctaText, { fontFamily: fonts.sansSemi }]}>
            {last ? t.enterShop : t.continue}
          </Text>
        </Tap>
        <Tap onPress={() => finish('/signup')} style={{ marginTop: 16, alignItems: 'center' }}>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontFamily: fonts.sansMedium, fontSize: 13 }}>
            {t.signUp}
          </Text>
        </Tap>
        <Tap onPress={() => finish('/login')} style={{ marginTop: 12, alignItems: 'center' }}>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontFamily: fonts.sansMedium, fontSize: 13 }}>
            {t.alreadyAccount}
          </Text>
        </Tap>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, paddingHorizontal: 28 },
  brand: { color: '#FFFFFF', fontSize: 12, letterSpacing: 3 },
  title: { color: '#FFFFFF', fontSize: 42, lineHeight: 46 },
  body: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 12,
    maxWidth: 300,
  },
  footer: { position: 'absolute', left: 24, right: 24, bottom: 0 },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 18 },
  dot: { width: 20, height: 2 },
  cta: { backgroundColor: '#FFFFFF', paddingVertical: 16, alignItems: 'center' },
  ctaText: { color: '#111111', fontSize: 14, letterSpacing: 0.3 },
});
