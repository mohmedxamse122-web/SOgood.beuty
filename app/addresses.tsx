import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, Field, Tap } from '../src/components/ui';
import { isCloudMode } from '../src/lib/backendMode';
import {
  createAddressCloud,
  deleteAddressCloud,
  setDefaultAddressCloud,
  sortAddresses,
  updateAddressCloud,
  validateAddress,
} from '../src/lib/profile';
import type { Address } from '../src/store';
import { useAppStore } from '../src/store';
import { spacing } from '../src/theme';
import { useBrandFonts } from '../src/theme/FontProvider';
import { useThemeColors } from '../src/theme/ThemeContext';
import { useT } from '../src/i18n';

type FormMode = 'idle' | 'add' | 'edit';

const emptyForm = { label: '', line: '', phone: '', isDefault: false };

export default function AddressesScreen() {
  const t = useT();
  const fonts = useBrandFonts();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const addresses = useAppStore((s) => s.addresses);
  const addAddress = useAppStore((s) => s.addAddress);
  const updateAddress = useAppStore((s) => s.updateAddress);
  const removeAddress = useAppStore((s) => s.removeAddress);
  const setDefaultAddress = useAppStore((s) => s.setDefaultAddress);

  const [mode, setMode] = useState<FormMode>('idle');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, rise]);

  const list = sortAddresses(addresses);

  function openAdd() {
    setMode('add');
    setEditingId(null);
    setForm({
      label: t.homeLabel,
      line: '',
      phone: user?.phone ?? '',
      isDefault: addresses.length === 0,
    });
    setError(null);
  }

  function openEdit(a: Address) {
    setMode('edit');
    setEditingId(a.id);
    setForm({
      label: a.label,
      line: a.line,
      phone: a.phone,
      isDefault: Boolean(a.isDefault),
    });
    setError(null);
  }

  function cancelForm() {
    setMode('idle');
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  async function saveForm() {
    setError(null);
    const validation = validateAddress(form);
    if (validation) {
      setError(validation);
      return;
    }

    setBusy(true);
    const payload = {
      label: form.label.trim(),
      line: form.line.trim(),
      phone: form.phone.trim(),
      isDefault: form.isDefault || addresses.length === 0,
    };

    if (mode === 'edit' && editingId) {
      if (isCloudMode() && user?.id) {
        const result = await updateAddressCloud(editingId, payload);
        setBusy(false);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        updateAddress(editingId, result.data);
        if (result.data.isDefault) setDefaultAddress(editingId);
      } else {
        updateAddress(editingId, payload);
        if (payload.isDefault) setDefaultAddress(editingId);
        setBusy(false);
      }
      Alert.alert(t.saved, t.addressUpdated);
      cancelForm();
      return;
    }

    if (isCloudMode() && user?.id) {
      const result = await createAddressCloud(payload);
      setBusy(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      addAddress(result.data);
      if (result.data.isDefault) setDefaultAddress(result.data.id);
    } else {
      addAddress(payload);
      setBusy(false);
    }
    Alert.alert(t.saved, t.addressAdded);
    cancelForm();
  }

  function confirmDelete(a: Address) {
    Alert.alert(t.deleteAddressTitle, t.deleteAddressBody, [
      { text: t.visitBack, style: 'cancel' },
      {
        text: t.remove,
        style: 'destructive',
        onPress: () => void onDelete(a.id),
      },
    ]);
  }

  async function onDelete(id: string) {
    setBusy(true);
    if (isCloudMode() && user?.id) {
      const result = await deleteAddressCloud(id);
      setBusy(false);
      if (!result.ok) {
        Alert.alert(t.missingInfo, result.message);
        return;
      }
    } else {
      setBusy(false);
    }
    removeAddress(id);
    if (editingId === id) cancelForm();
    Alert.alert(t.saved, t.addressDeleted);
  }

  async function onSetDefault(id: string) {
    setBusy(true);
    if (isCloudMode() && user?.id) {
      const result = await setDefaultAddressCloud(id);
      setBusy(false);
      if (!result.ok) {
        Alert.alert(t.missingInfo, result.message);
        return;
      }
    } else {
      setBusy(false);
    }
    setDefaultAddress(id);
    Alert.alert(t.saved, t.defaultAddressSet);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: insets.top + 12,
            paddingHorizontal: spacing.lg,
            paddingBottom: insets.bottom + 48,
          }}
        >
          <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
            <Tap onPress={() => router.back()} hitSlop={12} style={styles.back}>
              <Text style={{ color: colors.muted, fontFamily: fonts.sansMedium }}>{t.visitBack}</Text>
            </Tap>

            <Text style={[styles.eyebrow, { color: colors.muted, fontFamily: fonts.sansMedium }]}>
              SO GOOD
            </Text>
            <Text style={[styles.title, { color: colors.text, fontFamily: fonts.display }]}>
              {t.addressesTitle}
            </Text>
            <Text style={[styles.lead, { color: colors.muted, fontFamily: fonts.sans }]}>
              {isCloudMode() ? t.addressesCloudHint : t.addressesDemoHint}
            </Text>

            {list.length === 0 && mode === 'idle' ? (
              <EmptyState
                title={t.noAddresses}
                body={t.noAddressesBody}
                actionLabel={t.addAddress}
                onAction={openAdd}
              />
            ) : (
              list.map((a) => (
                <View
                  key={a.id}
                  style={[
                    styles.card,
                    {
                      borderColor: a.isDefault ? colors.gold : colors.border,
                      backgroundColor: a.isDefault ? colors.goldSoft : colors.card,
                    },
                  ]}
                >
                  <View style={styles.cardHead}>
                    <Text style={[styles.label, { fontFamily: fonts.sansSemi, color: colors.text }]}>
                      {a.label}
                    </Text>
                    {a.isDefault ? (
                      <Text style={[styles.badge, { color: colors.gold, fontFamily: fonts.sansMedium }]}>
                        {t.defaultBadge}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={{ color: colors.text, fontFamily: fonts.sans, marginTop: 6 }}>{a.line}</Text>
                  <Text style={{ color: colors.muted, fontFamily: fonts.sans, marginTop: 4 }}>{a.phone}</Text>
                  <View style={styles.actions}>
                    {!a.isDefault && (
                      <Tap disabled={busy} onPress={() => void onSetDefault(a.id)}>
                        <Text style={[styles.action, { color: colors.gold, fontFamily: fonts.sansMedium }]}>
                          {t.setDefault}
                        </Text>
                      </Tap>
                    )}
                    <Tap disabled={busy} onPress={() => openEdit(a)}>
                      <Text style={[styles.action, { color: colors.text, fontFamily: fonts.sansMedium }]}>
                        {t.edit}
                      </Text>
                    </Tap>
                    <Tap disabled={busy} onPress={() => confirmDelete(a)}>
                      <Text style={[styles.action, { color: colors.danger, fontFamily: fonts.sansMedium }]}>
                        {t.remove}
                      </Text>
                    </Tap>
                  </View>
                </View>
              ))
            )}

            {mode === 'idle' && list.length > 0 && (
              <Button label={t.addAddress} variant="gold" onPress={openAdd} disabled={busy} />
            )}

            {mode !== 'idle' && (
              <View style={styles.form}>
                <Text style={[styles.formTitle, { fontFamily: fonts.sansSemi, color: colors.text }]}>
                  {mode === 'edit' ? t.editAddress : t.addAddress}
                </Text>
                <Field
                  label={t.addressLabel}
                  value={form.label}
                  onChangeText={(v) => {
                    setForm((f) => ({ ...f, label: v }));
                    setError(null);
                  }}
                  placeholder={t.homeLabel}
                  editable={!busy}
                />
                <Field
                  label={t.addressLine}
                  value={form.line}
                  onChangeText={(v) => {
                    setForm((f) => ({ ...f, line: v }));
                    setError(null);
                  }}
                  placeholder={t.addressLine}
                  editable={!busy}
                  multiline
                />
                <Field
                  label={t.phone}
                  value={form.phone}
                  onChangeText={(v) => {
                    setForm((f) => ({ ...f, phone: v }));
                    setError(null);
                  }}
                  keyboardType="phone-pad"
                  placeholder={t.phone}
                  editable={!busy}
                  error={error ?? undefined}
                />
                <Tap
                  disabled={busy}
                  onPress={() => setForm((f) => ({ ...f, isDefault: !f.isDefault }))}
                  style={styles.defaultToggle}
                >
                  <View
                    style={[
                      styles.check,
                      {
                        borderColor: colors.border,
                        backgroundColor: form.isDefault ? colors.gold : 'transparent',
                      },
                    ]}
                  />
                  <Text style={{ color: colors.text, fontFamily: fonts.sans }}>{t.setAsDefault}</Text>
                </Tap>
                <Button
                  label={mode === 'edit' ? t.saveChanges : t.saveAddress}
                  loading={busy}
                  disabled={busy}
                  onPress={() => void saveForm()}
                />
                <View style={{ height: spacing.sm }} />
                <Button label={t.visitBack} variant="ghost" disabled={busy} onPress={cancelForm} />
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  back: { marginBottom: 16, alignSelf: 'flex-start' },
  eyebrow: { fontSize: 11, letterSpacing: 2.4, marginBottom: 6 },
  title: { fontSize: 36, lineHeight: 40, marginBottom: 8 },
  lead: { fontSize: 14, lineHeight: 20, marginBottom: 22 },
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { fontSize: 16 },
  badge: { fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 14,
  },
  action: { fontSize: 13 },
  form: { marginTop: 8 },
  formTitle: { fontSize: 18, marginBottom: 14 },
  defaultToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  check: {
    width: 18,
    height: 18,
    borderWidth: 1,
  },
});
