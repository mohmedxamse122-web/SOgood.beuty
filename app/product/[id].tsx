import { useMemo, useState } from 'react';
import {
  Image,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Button, ProductCard, SectionHeader, Tap } from '../../src/components/ui';
import { reviewsFor } from '../../src/data/reviews';
import { useAppStore } from '../../src/store';
import { radius, spacing } from '../../src/theme';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useT } from '../../src/i18n';

export default function ProductScreen() {
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const catalog = useAppStore((s) => s.catalog);
  const product = catalog.find((p) => p.id === id);
  const addToCart = useAppStore((s) => s.addToCart);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const [cartFlash, setCartFlash] = useState(false);

  const related = useMemo(
    () =>
      catalog
        .filter(
          (p) =>
            p.id !== id &&
            (p.category === product?.category ||
              p.concerns.some((c) => product?.concerns.includes(c)))
        )
        .slice(0, 6),
    [catalog, id, product]
  );

  if (!product) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg, padding: spacing.lg, paddingTop: insets.top + 20 }]}>
        <Text style={{ color: colors.text, fontFamily: fonts.sans }}>{t.productNotFound}</Text>
      </View>
    );
  }

  const item = product;
  const wished = wishlistIds.includes(item.id);
  const reviews = reviewsFor(item.id);
  const onSale = !!(item.compareAtPrice && item.compareAtPrice > item.price);

  function onAddToCart() {
    addToCart(item);
    setCartFlash(true);
    setTimeout(() => setCartFlash(false), 1200);
  }

  async function onShare() {
    try {
      await Share.share({
        message: `SO GOOD Beauty — ${item.name} ($${item.price.toFixed(2)})`,
      });
    } catch {
      // cancelled
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 4 }]}>
        <Tap onPress={() => router.back()} hitSlop={12} style={styles.topBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Tap>
        <View style={styles.topRight}>
          <Tap onPress={() => void onShare()} hitSlop={10} style={styles.topBtn}>
            <Ionicons name="share-outline" size={22} color={colors.text} />
          </Tap>
          <Tap onPress={() => toggleWishlist(item.id)} hitSlop={10} style={styles.topBtn}>
            <Ionicons name={wished ? 'heart' : 'heart-outline'} size={22} color={colors.text} />
          </Tap>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: item.image }}
          style={{ width, height: width * 1.05, backgroundColor: colors.accentSoft }}
          resizeMode="cover"
        />

        <View style={{ paddingHorizontal: spacing.lg, paddingTop: 20 }}>
          {item.tag ? <Badge label={item.tag} tone={onSale ? 'sale' : 'gold'} /> : null}
          <Text style={[styles.name, { color: colors.text, fontFamily: fonts.display }]}>
            {item.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={{ fontSize: 22, color: colors.text, fontFamily: fonts.sansBold }}>
              ${item.price.toFixed(2)}
            </Text>
            {onSale && (
              <Text
                style={{
                  fontSize: 15,
                  color: colors.muted,
                  textDecorationLine: 'line-through',
                  fontFamily: fonts.sans,
                }}
              >
                ${item.compareAtPrice!.toFixed(2)}
              </Text>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 }}>
              <Ionicons name="star" size={14} color={colors.gold} />
              <Text style={{ color: colors.text, fontFamily: fonts.sansMedium }}>
                {item.rating.toFixed(1)}
              </Text>
              <Text style={{ color: colors.muted, fontFamily: fonts.sans }}>
                ({t.reviewsCount.replace('{n}', String(item.reviews))})
              </Text>
            </View>
          </View>
          <Text style={{ marginTop: 4, color: colors.muted, fontFamily: fonts.sans, fontSize: 13 }}>
            {(item.brand || 'SO GOOD') + (item.sku ? ` · ${item.sku}` : '')}
          </Text>
          <Text style={{ marginTop: 8, color: colors.softGreen, fontFamily: fonts.sansSemi, fontSize: 13 }}>
            {item.inStock ? t.inStock : t.outOfStock}
            {item.stockQty != null ? ` · ${item.stockQty}` : ''}
          </Text>

          {[
            [t.description, item.description],
            [t.benefits, item.benefits],
            [t.ingredients, item.ingredients],
            [t.directions, item.directions],
            [t.suitableFor, item.skinTypes.join(' · ')],
            item.warnings ? ['Warnings', item.warnings] : null,
          ]
            .filter(Boolean)
            .map((pair) => {
              const [label, body] = pair as [string, string];
              return (
            <View key={label} style={[styles.block, { borderTopColor: colors.border }]}>
              <Text style={[styles.blockLabel, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
                {label}
              </Text>
              <Text style={[styles.blockBody, { color: colors.text, fontFamily: fonts.sans }]}>
                {body}
              </Text>
            </View>
              );
            })}

          <Text style={[styles.reviewsTitle, { color: colors.text, fontFamily: fonts.sansBold }]}>
            {t.customerReviews}
          </Text>
          {reviews.length === 0 ? (
            <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginBottom: 14 }}>
              {t.noReviews}
            </Text>
          ) : (
            reviews.map((r) => (
              <View key={r.id} style={[styles.block, { borderTopColor: colors.border }]}>
                <Text style={{ color: colors.text, fontFamily: fonts.sansSemi }}>
                  {r.name} · {'★'.repeat(r.rating)}
                </Text>
                <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginTop: 8, lineHeight: 20 }}>
                  {r.comment}
                </Text>
              </View>
            ))
          )}
        </View>

        {related.length > 0 && (
          <>
            <SectionHeader title={t.relatedProducts} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: 14 }}>
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  wished={wishlistIds.includes(p.id)}
                  onToggleWish={() => toggleWishlist(p.id)}
                />
              ))}
            </ScrollView>
          </>
        )}
      </ScrollView>

      <View
        style={[
          styles.sticky,
          {
            paddingBottom: insets.bottom + 12,
            backgroundColor: colors.bg,
            borderTopColor: colors.border,
          },
        ]}
      >
        <Button
          label={cartFlash ? t.addedToCart : t.addToCart}
          onPress={onAddToCart}
          style={{ flex: 1 }}
        />
        <Button
          label={t.buyNow}
          variant="gold"
          onPress={() => {
            addToCart(item);
            router.push('/checkout');
          }}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  topRight: { flexDirection: 'row' },
  topBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  name: { fontSize: 30, lineHeight: 36, marginTop: 10 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  block: {
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  blockLabel: {
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  blockBody: { lineHeight: 21, fontSize: 14 },
  reviewsTitle: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 10,
  },
  sticky: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
