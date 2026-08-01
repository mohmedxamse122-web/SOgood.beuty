import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, EmptyState, ProductCard, Tap } from '../src/components/ui';
import { useAppStore } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { useT } from '../src/i18n';
import { radius, spacing } from '../src/theme';

const HISTORY_KEY = 'sogood-search-history';
const POPULAR = ['serum', 'cleanser', 'SPF', 'shampoo', 'lip'];

export default function SearchScreen() {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{
    category?: string;
    concern?: string;
    q?: string;
    filter?: string;
  }>();
  const catalog = useAppStore((s) => s.catalog);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);

  const [query, setQuery] = useState(params.q ?? '');
  const [history, setHistory] = useState<string[]>([]);
  const [sort, setSort] = useState<'relevance' | 'priceAsc' | 'priceDesc'>('relevance');
  const category = params.category;
  const concern = params.concern;
  const merchFilter = params.filter;

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then((raw) => {
      if (raw) setHistory(JSON.parse(raw) as string[]);
    });
  }, []);

  async function pushHistory(term: string) {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...history.filter((h) => h.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }

  const results = useMemo(() => {
    let list = catalog;
    if (category) list = list.filter((p) => p.category === category);
    if (merchFilter === 'new') list = list.filter((p) => p.newArrival || p.tag === 'New');
    if (merchFilter === 'bestsellers') list = list.filter((p) => p.bestSeller || p.tag === 'Best');
    if (concern) {
      list = list.filter(
        (p) =>
          p.concerns.includes(concern) ||
          (p.hairConcerns || []).includes(concern)
      );
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          p.concerns.some((c) => c.includes(q)) ||
          (p.hairConcerns || []).some((c) => c.includes(q))
      );
    }
    if (sort === 'priceAsc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [catalog, category, concern, merchFilter, query, sort]);

  const colW = (width - spacing.lg * 2 - 14) / 2;
  const showIdle = !query && !category && !concern && !merchFilter;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <View style={styles.top}>
        <Tap hitSlop={10} onPress={() => router.back()} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Tap>
        <View style={[styles.searchBar, { backgroundColor: colors.accentSoft, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => pushHistory(query)}
            placeholder={t.search}
            placeholderTextColor={colors.muted}
            style={{ flex: 1, color: colors.text, fontFamily: fonts.sans, fontSize: 15, paddingVertical: 10 }}
            returnKeyType="search"
          />
          {!!query && (
            <Tap onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Tap>
          )}
        </View>
      </View>

      {(category || concern) && (
        <View style={styles.filterRow}>
          {category ? <Chip label={category} selected onPress={() => router.setParams({ category: undefined })} /> : null}
          {concern ? <Chip label={concern} selected onPress={() => router.setParams({ concern: undefined })} /> : null}
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
        {(
          [
            ['relevance', t.forYou],
            ['priceAsc', '$ ↑'],
            ['priceDesc', '$ ↓'],
          ] as const
        ).map(([key, label]) => (
          <Chip key={key} label={label} selected={sort === key} onPress={() => setSort(key)} />
        ))}
      </ScrollView>

      {showIdle ? (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
          {history.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.text }}>
                  {t.recentSearches}
                </Text>
                <Tap
                  onPress={async () => {
                    setHistory([]);
                    await AsyncStorage.removeItem(HISTORY_KEY);
                  }}
                >
                  <Text style={{ color: colors.gold, fontFamily: fonts.sansMedium }}>{t.clearHistory}</Text>
                </Tap>
              </View>
              <View style={styles.chipWrap}>
                {history.map((h) => (
                  <Chip key={h} label={h} onPress={() => setQuery(h)} />
                ))}
              </View>
            </View>
          )}
          <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.text, marginBottom: 12 }}>
            {t.popularSearches}
          </Text>
          <View style={styles.chipWrap}>
            {POPULAR.map((p) => (
              <Chip
                key={p}
                label={p}
                onPress={() => {
                  setQuery(p);
                  void pushHistory(p);
                }}
              />
            ))}
          </View>
          <Text style={{ marginTop: 28, fontFamily: fonts.sansBold, fontSize: 16, color: colors.text, marginBottom: 14 }}>
            {t.recommended}
          </Text>
          <View style={styles.grid}>
            {catalog.slice(0, 4).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                width={colW}
                wished={wishlistIds.includes(p.id)}
                onToggleWish={() => toggleWishlist(p.id)}
              />
            ))}
          </View>
        </ScrollView>
      ) : results.length === 0 ? (
        <EmptyState title={t.wishlistEmpty} body={t.shelfNote} actionLabel={t.browseProducts} onAction={() => router.push('/(tabs)/home')} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 14, paddingHorizontal: spacing.lg }}
          contentContainerStyle={{ gap: 18, paddingBottom: 40, paddingTop: 8 }}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              width={colW}
              wished={wishlistIds.includes(item.id)}
              onToggleWish={() => toggleWishlist(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 6, paddingBottom: 8 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 22,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, marginBottom: 8 },
  sortRow: { paddingHorizontal: spacing.lg, gap: 8, paddingBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
});
