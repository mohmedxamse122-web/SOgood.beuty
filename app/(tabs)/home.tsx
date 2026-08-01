import { useMemo } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, ProductCard, SectionHeader, Tap } from '../../src/components/ui';
import {
  HAIR_CONCERN_CHIPS,
  SKIN_CONCERN_CHIPS,
  isBestSeller,
  isFeatured,
  isNewArrival,
} from '../../src/data/products';
import { useAppStore } from '../../src/store';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { useT } from '../../src/i18n';
import { radius, spacing } from '../../src/theme';

const BEAUTY = [
  { ch: 'B', color: '#8EC5FF' },
  { ch: 'E', color: '#C4B5FD' },
  { ch: 'A', color: '#111111' },
  { ch: 'U', color: '#86EFAC' },
  { ch: 'T', color: '#B8956C' },
  { ch: 'Y', color: '#FDA4AF' },
] as const;

const HERO =
  'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1400&q=80';

export default function HomeScreen() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const catalog = useAppStore((s) => s.catalog);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const cartCount = useAppStore((s) => s.cart.reduce((n, c) => n + c.qty, 0));

  const featured = useMemo(() => catalog.filter(isFeatured).slice(0, 6), [catalog]);
  const newArrivals = useMemo(() => catalog.filter(isNewArrival), [catalog]);
  const bestSellers = useMemo(() => catalog.filter(isBestSeller), [catalog]);
  const flash = useMemo(
    () => catalog.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price),
    [catalog]
  );
  const recommended = useMemo(() => [...catalog].sort((a, b) => b.rating - a.rating).slice(0, 6), [catalog]);

  function openConcern(concern: string) {
    router.push({ pathname: '/search', params: { concern } });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Tap style={[styles.searchHit, { backgroundColor: colors.accentSoft }]} onPress={() => router.push('/search')}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <Text style={{ flex: 1, color: colors.muted, fontFamily: fonts.sans, fontSize: 15 }}>
            {t.search}
          </Text>
        </Tap>
        <Tap hitSlop={10} style={styles.iconBtn} onPress={() => router.push('/cart')}>
          <Ionicons name="bag-outline" size={24} color={colors.text} />
          {cartCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.gold }]}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </Tap>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>
        <View style={styles.brandRow}>
          <Text style={[styles.brandSo, { color: colors.text, fontFamily: fonts.sansBold }]}>SO GOOD</Text>
          <View style={styles.beautyRow}>
            {BEAUTY.map((l) => (
              <Text key={l.ch} style={[styles.beautyLetter, { color: l.color, fontFamily: fonts.sansSemi }]}>
                {l.ch}
              </Text>
            ))}
          </View>
        </View>

        <View style={[styles.hero, { width: width - spacing.lg * 2 }]}>
          <Image
            source={{ uri: HERO }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.72)']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View style={[styles.heroAccent, { backgroundColor: colors.gold }]} />
          <Text style={[styles.heroTitle, { fontFamily: fonts.displayItalic }]}>{t.heroLine}</Text>
          <Text style={[styles.heroBody, { fontFamily: fonts.sans }]}>{t.heroSupport}</Text>
        </View>

        <SectionHeader title={t.featured} subtitle={t.featuredNote} actionLabel={t.seeAll} onAction={() => router.push('/(tabs)/categories')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
          {(featured.length ? featured : catalog).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              wished={wishlistIds.includes(p.id)}
              onToggleWish={() => toggleWishlist(p.id)}
            />
          ))}
        </ScrollView>

        <SectionHeader title={t.newArrivals} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
          {(newArrivals.length ? newArrivals : catalog.slice(0, 4)).map((p) => (
            <ProductCard key={`n-${p.id}`} product={p} wished={wishlistIds.includes(p.id)} onToggleWish={() => toggleWishlist(p.id)} />
          ))}
        </ScrollView>

        <SectionHeader title={t.bestSellers} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
          {(bestSellers.length ? bestSellers : catalog.slice(0, 4)).map((p) => (
            <ProductCard key={`b-${p.id}`} product={p} wished={wishlistIds.includes(p.id)} onToggleWish={() => toggleWishlist(p.id)} />
          ))}
        </ScrollView>

        {flash.length > 0 && (
          <>
            <SectionHeader title={t.flashSale} subtitle={t.deliveryEstimate} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
              {flash.map((p) => (
                <ProductCard key={`f-${p.id}`} product={p} wished={wishlistIds.includes(p.id)} onToggleWish={() => toggleWishlist(p.id)} />
              ))}
            </ScrollView>
          </>
        )}

        <SectionHeader title={t.shopByCategory} actionLabel={t.seeAll} onAction={() => router.push('/(tabs)/categories')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRail}>
          {['Skincare', 'Hair', 'Sun', 'Lips', 'Body'].map((c) => (
            <Chip
              key={c}
              label={c}
              onPress={() => router.push({ pathname: '/search', params: { category: c } })}
            />
          ))}
        </ScrollView>

        <SectionHeader title={t.skinConcerns} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRail}>
          {SKIN_CONCERN_CHIPS.map((c) => (
            <Chip key={c} label={c} onPress={() => openConcern(c)} />
          ))}
        </ScrollView>

        <SectionHeader title={t.hairConcerns} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRail}>
          {HAIR_CONCERN_CHIPS.map((c) => (
            <Chip key={c} label={c} onPress={() => openConcern(c)} />
          ))}
        </ScrollView>

        <SectionHeader title={t.recommended} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
          {recommended.map((p) => (
            <ProductCard key={`r-${p.id}`} product={p} wished={wishlistIds.includes(p.id)} onToggleWish={() => toggleWishlist(p.id)} />
          ))}
        </ScrollView>

        <Tap style={styles.deskLink} onPress={() => router.push('/visit')}>
          <Ionicons name="ticket-outline" size={18} color={colors.gold} />
          <Text style={{ color: colors.text, fontFamily: fonts.sansMedium, flex: 1 }}>{t.visitDeskLink}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Tap>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 10,
  },
  searchHit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 22,
    paddingHorizontal: 14,
    minHeight: 44,
  },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  brandRow: { paddingHorizontal: spacing.lg, paddingBottom: 12 },
  brandSo: { fontSize: 13, letterSpacing: 2.5 },
  beautyRow: { flexDirection: 'row', marginTop: 2, gap: 1 },
  beautyLetter: { fontSize: 10, letterSpacing: 2 },
  hero: {
    alignSelf: 'center',
    height: 200,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: 8,
    justifyContent: 'flex-end',
    padding: 18,
  },
  heroAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  heroTitle: { color: '#FFF', fontSize: 26, lineHeight: 30, maxWidth: 280 },
  heroBody: { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 8, maxWidth: 280, lineHeight: 18 },
  rail: { paddingHorizontal: spacing.lg, gap: 14 },
  chipRail: { paddingHorizontal: spacing.lg, gap: 8, paddingBottom: 4 },
  deskLink: {
    marginHorizontal: spacing.lg,
    marginTop: 28,
    paddingVertical: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E8E4DC',
  },
});
