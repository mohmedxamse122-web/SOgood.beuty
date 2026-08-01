import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tap } from '../../src/components/ui';
import { SHOP_CATEGORIES, type ShopCategory } from '../../src/data/products';
import { fetchCategoriesCloud } from '../../src/lib/products';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useThemeColors } from '../../src/theme/ThemeContext';
import { useT } from '../../src/i18n';
import { radius, spacing } from '../../src/theme';

export default function CategoriesScreen() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const colW = (width - spacing.lg * 2 - 12) / 2;
  const [categories, setCategories] = useState<ShopCategory[]>(SHOP_CATEGORIES);

  useEffect(() => {
    void fetchCategoriesCloud().then(setCategories);
  }, []);

  function openCategory(cat: ShopCategory) {
    if (cat.filter === 'new') {
      router.push({ pathname: '/search', params: { filter: 'new' } });
      return;
    }
    if (cat.filter === 'bestsellers') {
      router.push({ pathname: '/search', params: { filter: 'bestsellers' } });
      return;
    }
    router.push({ pathname: '/search', params: { category: cat.id } });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top + 8 }]}>
      <Text style={[styles.title, { color: colors.text, fontFamily: fonts.sansBold }]}>
        {t.shopByCategory}
      </Text>
      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {categories.map((cat) => (
          <Tap
            key={cat.id}
            style={{ width: colW, height: colW * 1.15, borderRadius: radius.lg, overflow: 'hidden' }}
            onPress={() => openCategory(cat)}
          >
            <Image
              source={{ uri: cat.image }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.65)']}
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 0 }}
            />
            <Text
              style={{
                position: 'absolute',
                left: 14,
                bottom: 14,
                color: '#FFF',
                fontSize: 16,
                fontFamily: fonts.sansSemi,
              }}
            >
              {cat.name}
            </Text>
          </Tap>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { fontSize: 28, paddingHorizontal: spacing.lg, marginBottom: 16 },
  grid: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 40,
  },
});
