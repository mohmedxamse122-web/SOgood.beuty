import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button, Field, Tap } from './ui';
import type { Product } from '../data/products';
import {
  fetchAdminProductsCloud,
  pickAndUploadProductImage,
  productToInput,
  setProductArchivedCloud,
  upsertProductCloud,
  type ProductInput,
} from '../lib/products';
import { useAppStore } from '../store';
import { useBrandFonts } from '../theme/FontProvider';
import { useThemeColors } from '../theme/ThemeContext';
import { spacing } from '../theme';

const CATEGORY_OPTIONS = ['Skincare', 'Hair', 'Body', 'Beauty', 'Lips', 'Sun', 'Kits'];

const emptyForm = (): ProductInput => ({
  name: '',
  price: 0,
  category: 'Skincare',
  brand: 'SO GOOD',
  shortDescription: '',
  description: '',
  ingredients: '',
  benefits: '',
  directions: '',
  warnings: '',
  inStock: true,
  stockQty: 20,
  sku: '',
  featured: false,
  bestSeller: false,
  newArrival: false,
  archived: false,
  concerns: [],
  skinTypes: ['all'],
  hairConcerns: [],
  image: '',
  accent: '#F5F3EF',
});

export function AdminProductsPanel({ onCatalogChanged }: { onCatalogChanged?: () => void }) {
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const setCatalog = useAppStore((s) => s.setCatalog);
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProductInput>(emptyForm());
  const [concernText, setConcernText] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    const list = await fetchAdminProductsCloud();
    setItems(list);
    setLoading(false);
  }

  useEffect(() => {
    void reload();
  }, []);

  function openCreate() {
    setForm(emptyForm());
    setConcernText('');
    setError(null);
    setEditing(true);
  }

  function openEdit(p: Product) {
    setForm(productToInput(p));
    setConcernText(p.concerns.join(', '));
    setError(null);
    setEditing(true);
  }

  async function save() {
    setError(null);
    setBusy(true);
    const concerns = concernText
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const result = await upsertProductCloud({
      ...form,
      concerns,
      price: Number(form.price) || 0,
      compareAtPrice:
        form.compareAtPrice != null && form.compareAtPrice !== ('' as never)
          ? Number(form.compareAtPrice)
          : null,
      stockQty: Number(form.stockQty) || 0,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    const next = await fetchAdminProductsCloud();
    setItems(next);
    setCatalog(next.filter((p) => !p.archived));
    setEditing(false);
    onCatalogChanged?.();
    Alert.alert('Saved', `${result.data.name} is up to date.`);
  }

  async function toggleArchive(p: Product) {
    setBusy(true);
    const result = await setProductArchivedCloud(p.id, !p.archived);
    setBusy(false);
    if (!result.ok) {
      Alert.alert('Error', result.message);
      return;
    }
    const next = await fetchAdminProductsCloud();
    setItems(next);
    setCatalog(next.filter((x) => !x.archived));
    onCatalogChanged?.();
  }

  async function onPickImage() {
    const id = form.id || `draft-${Date.now()}`;
    setBusy(true);
    const result = await pickAndUploadProductImage(id);
    setBusy(false);
    if (!result.ok) {
      if (result.message !== 'No photo selected.') setError(result.message);
      return;
    }
    setForm((f) => ({ ...f, image: result.data, images: [result.data] }));
  }

  if (loading) {
    return (
      <View style={{ paddingVertical: 40, alignItems: 'center' }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  if (editing) {
    return (
      <View>
        <Text style={[styles.section, { fontFamily: fonts.sansSemi, color: colors.text }]}>
          {form.id ? 'Edit product' : 'New product'}
        </Text>
        <Tap onPress={() => void onPickImage()} style={styles.imagePick}>
          {form.image ? (
            <Image source={{ uri: form.image }} style={styles.preview} />
          ) : (
            <Text style={{ color: colors.muted, fontFamily: fonts.sans }}>Tap to add image</Text>
          )}
        </Tap>
        <Field
          label="Name"
          value={form.name}
          onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
          editable={!busy}
        />
        <Field
          label="SKU"
          value={form.sku || ''}
          onChangeText={(v) => setForm((f) => ({ ...f, sku: v }))}
          editable={!busy}
        />
        <Field
          label="Brand"
          value={form.brand || 'SO GOOD'}
          onChangeText={(v) => setForm((f) => ({ ...f, brand: v }))}
          editable={!busy}
        />
        <Text style={[styles.label, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
          Category
        </Text>
        <View style={styles.chips}>
          {CATEGORY_OPTIONS.map((c) => (
            <Tap
              key={c}
              onPress={() => setForm((f) => ({ ...f, category: c }))}
              style={[
                styles.chip,
                {
                  borderColor: colors.border,
                  backgroundColor: form.category === c ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: form.category === c ? '#FFF' : colors.text,
                  fontFamily: fonts.sansMedium,
                  fontSize: 12,
                }}
              >
                {c}
              </Text>
            </Tap>
          ))}
        </View>
        <Field
          label="Price"
          value={String(form.price ?? '')}
          onChangeText={(v) => setForm((f) => ({ ...f, price: Number(v) || 0 }))}
          keyboardType="decimal-pad"
          editable={!busy}
        />
        <Field
          label="Compare-at price"
          value={form.compareAtPrice != null ? String(form.compareAtPrice) : ''}
          onChangeText={(v) =>
            setForm((f) => ({
              ...f,
              compareAtPrice: v.trim() ? Number(v) : null,
            }))
          }
          keyboardType="decimal-pad"
          editable={!busy}
        />
        <Field
          label="Stock qty"
          value={String(form.stockQty ?? 0)}
          onChangeText={(v) => setForm((f) => ({ ...f, stockQty: Number(v) || 0 }))}
          keyboardType="number-pad"
          editable={!busy}
        />
        <Field
          label="Short description"
          value={form.shortDescription || ''}
          onChangeText={(v) => setForm((f) => ({ ...f, shortDescription: v }))}
          editable={!busy}
        />
        <Field
          label="Description"
          value={form.description}
          onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
          editable={!busy}
          multiline
        />
        <Field
          label="Ingredients"
          value={form.ingredients || ''}
          onChangeText={(v) => setForm((f) => ({ ...f, ingredients: v }))}
          editable={!busy}
        />
        <Field
          label="Benefits"
          value={form.benefits || ''}
          onChangeText={(v) => setForm((f) => ({ ...f, benefits: v }))}
          editable={!busy}
        />
        <Field
          label="How to use"
          value={form.directions || ''}
          onChangeText={(v) => setForm((f) => ({ ...f, directions: v }))}
          editable={!busy}
        />
        <Field
          label="Warnings"
          value={form.warnings || ''}
          onChangeText={(v) => setForm((f) => ({ ...f, warnings: v }))}
          editable={!busy}
        />
        <Field
          label="Concerns (comma-separated)"
          value={concernText}
          onChangeText={setConcernText}
          editable={!busy}
          placeholder="acne, dryness, glow"
        />
        <Field
          label="Image URL"
          value={form.image}
          onChangeText={(v) => setForm((f) => ({ ...f, image: v }))}
          editable={!busy}
          autoCapitalize="none"
        />

        {[
          ['Featured', 'featured'],
          ['Best seller', 'bestSeller'],
          ['New arrival', 'newArrival'],
        ].map(([label, key]) => (
          <View key={key} style={styles.switchRow}>
            <Text style={{ color: colors.text, fontFamily: fonts.sans }}>{label}</Text>
            <Switch
              value={Boolean(form[key as 'featured' | 'bestSeller' | 'newArrival'])}
              onValueChange={(v) => setForm((f) => ({ ...f, [key]: v }))}
            />
          </View>
        ))}

        {!!error && (
          <Text style={{ color: colors.danger, marginBottom: 12, fontFamily: fonts.sans }}>{error}</Text>
        )}
        <Button label="Save product" loading={busy} disabled={busy} onPress={() => void save()} />
        <View style={{ height: spacing.sm }} />
        <Button
          label="Cancel"
          variant="ghost"
          disabled={busy}
          onPress={() => setEditing(false)}
        />
      </View>
    );
  }

  return (
    <View>
      <View style={styles.head}>
        <Text style={[styles.section, { fontFamily: fonts.sansSemi, color: colors.text }]}>
          Products ({items.length})
        </Text>
        <Tap onPress={openCreate}>
          <Text style={{ color: colors.gold, fontFamily: fonts.sansSemi }}>Add</Text>
        </Tap>
      </View>
      {items.map((p) => (
        <View
          key={p.id}
          style={[styles.card, { borderBottomColor: colors.border, opacity: p.archived ? 0.55 : 1 }]}
        >
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {!!p.image && <Image source={{ uri: p.image }} style={styles.thumb} />}
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.sansSemi, color: colors.text }}>{p.name}</Text>
              <Text style={{ color: colors.muted, fontSize: 12, fontFamily: fonts.sans, marginTop: 4 }}>
                {p.id} · {p.category} · ${p.price.toFixed(2)} · stock {p.stockQty ?? 0}
                {p.archived ? ' · archived' : ''}
              </Text>
            </View>
          </View>
          <View style={styles.actions}>
            <Tap disabled={busy} onPress={() => openEdit(p)}>
              <Text style={{ color: colors.text, fontFamily: fonts.sansMedium }}>Edit</Text>
            </Tap>
            <Tap disabled={busy} onPress={() => void toggleArchive(p)}>
              <Text style={{ color: colors.danger, fontFamily: fonts.sansMedium }}>
                {p.archived ? 'Restore' : 'Archive'}
              </Text>
            </Tap>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  section: { fontSize: 16, marginBottom: 12 },
  card: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  thumb: { width: 52, height: 52 },
  actions: { flexDirection: 'row', gap: 18, marginTop: 12 },
  imagePick: {
    height: 140,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E8E4DC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  preview: { width: '100%', height: '100%' },
  label: {
    fontSize: 12,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
});
