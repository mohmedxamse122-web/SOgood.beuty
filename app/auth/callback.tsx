import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { completeAuthFromUrl } from '../../src/lib/auth';
import { useAppStore } from '../../src/store';
import { useBrandFonts } from '../../src/theme/FontProvider';
import { useT } from '../../src/i18n';

/** Deep-link landing for Google / Apple / magic-link (sogood://auth/callback) */
export default function AuthCallbackScreen() {
  const fonts = useBrandFonts();
  const t = useT();
  const login = useAppStore((s) => s.login);
  const [message, setMessage] = useState('…');

  useEffect(() => {
    let alive = true;
    (async () => {
      const url = (await Linking.getInitialURL()) || Linking.createURL('auth/callback');
      const result = await completeAuthFromUrl(url);
      if (!alive) return;
      if (result.ok) {
        login(result.user);
        router.replace('/(tabs)/home');
        return;
      }
      setMessage(result.message);
      setTimeout(() => router.replace('/login'), 1600);
    })();
    return () => {
      alive = false;
    };
  }, [login]);

  return (
    <View style={styles.wrap}>
      <ActivityIndicator color="#111111" />
      <Text style={[styles.text, { fontFamily: fonts.sans }]}>{message || t.logIn}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  text: { color: '#6B6B6B', fontSize: 14, textAlign: 'center' },
});
