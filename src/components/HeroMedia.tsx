import { useEffect, useState, ComponentType } from 'react';
import { Image, NativeModules, StyleSheet, View, ViewStyle } from 'react-native';

/** Calm editorial beauty atmosphere — not a busy product flat-lay */
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1600&q=80';

/** Soft muted loop when native AV exists */
const HERO_VIDEO =
  'https://assets.mixkit.co/videos/preview/mixkit-young-woman-applying-moisturizer-on-her-face-39800-large.mp4';

type VideoProps = {
  source: { uri: string };
  style?: ViewStyle | ViewStyle[];
  resizeMode?: string;
  shouldPlay?: boolean;
  isLooping?: boolean;
  isMuted?: boolean;
  onError?: () => void;
};

/**
 * Hero media: looping video when Expo AV native module is available,
 * otherwise static image (Expo Go–safe — never crashes).
 */
export function HeroMedia() {
  const [VideoComp, setVideoComp] = useState<ComponentType<VideoProps> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const hasNativeAV = Boolean(
      (NativeModules as { ExponentAV?: unknown }).ExponentAV
    );
    if (!hasNativeAV) return;

    (async () => {
      try {
        const av = await import('expo-av');
        if (!cancelled && av.Video) {
          setVideoComp(() => av.Video as unknown as ComponentType<VideoProps>);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const showVideo = !!VideoComp && !failed;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image source={{ uri: HERO_IMAGE }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      {showVideo && VideoComp && (
        <VideoComp
          source={{ uri: HERO_VIDEO }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          shouldPlay
          isLooping
          isMuted
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}
