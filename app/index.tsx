import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../src/store';
import { useBrandFonts } from '../src/theme/FontProvider';

const LOGO = require('../assets/logo.png');

/**
 * Quiet brand splash — logo only, no typing / phases / fake mark.
 */
export default function SplashScreen() {
  const fonts = useBrandFonts();
  const insets = useSafeAreaInsets();
  const hasOnboarded = useAppStore((s) => s.hasOnboarded);
  const [hydrated, setHydrated] = useState(() => useAppStore.persist.hasHydrated());
  const animDone = useRef(false);

  const screen = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.96)).current;
  const logoY = useRef(new Animated.Value(10)).current;
  const line = useRef(new Animated.Value(0)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    return useAppStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoY, {
          toValue: 0,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(line, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(tagOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(700),
    ]).start(() => {
      animDone.current = true;
    });
  }, [line, logoOpacity, logoScale, logoY, tagOpacity]);

  useEffect(() => {
    if (!hydrated) return;
    const id = setInterval(() => {
      if (!animDone.current) return;
      clearInterval(id);
      Animated.timing(screen, {
        toValue: 0,
        duration: 320,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        // Guests may browse after onboarding; auth is required only for cloud checkout.
        if (!hasOnboarded) router.replace('/onboarding');
        else router.replace('/(tabs)/home');
      });
    }, 40);
    return () => clearInterval(id);
  }, [hasOnboarded, hydrated, screen]);

  const lineW = line.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 56],
  });

  return (
    <Animated.View style={[styles.root, { opacity: screen }]}>
      <View style={styles.center}>
        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [{ scale: logoScale }, { translateY: logoY }],
            alignItems: 'center',
          }}
        >
          <Image source={LOGO} style={styles.logo} resizeMode="contain" />
        </Animated.View>

        <Animated.View style={[styles.rule, { width: lineW }]} />

        <Animated.Text
          style={[
            styles.tag,
            { fontFamily: fonts.sansMedium, opacity: tagOpacity },
          ]}
        >
          Quiet beauty
        </Animated.Text>
      </View>

      <Text
        style={[
          styles.foot,
          {
            fontFamily: fonts.sans,
            bottom: Math.max(28, insets.bottom + 16),
          },
        ]}
      >
        SO GOOD
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  logo: {
    width: 260,
    height: 110,
  },
  rule: {
    height: 1.5,
    backgroundColor: '#111111',
    marginTop: 28,
  },
  tag: {
    marginTop: 16,
    fontSize: 12,
    letterSpacing: 2.4,
    color: '#6B6B6B',
    textTransform: 'uppercase',
  },
  foot: {
    position: 'absolute',
    alignSelf: 'center',
    fontSize: 10,
    letterSpacing: 3,
    color: '#B0B0B0',
  },
});
