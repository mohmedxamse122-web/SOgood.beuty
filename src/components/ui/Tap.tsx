import { ReactNode } from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useThemeColors } from '../../theme/ThemeContext';

/**
 * Pressable with clear feedback.
 * Use scrollFriendly inside ScrollViews so swipes still scroll.
 */
export function Tap({
  children,
  style,
  pressedStyle,
  disabled,
  hitSlop = 8,
  scrollFriendly = false,
  ...rest
}: Omit<PressableProps, 'style'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  scrollFriendly?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={hitSlop}
      unstable_pressDelay={scrollFriendly ? 80 : 0}
      {...rest}
      style={({ pressed }) => [
        style,
        pressed &&
          !disabled && [
            scrollFriendly
              ? { opacity: 0.82 }
              : { opacity: 0.72, transform: [{ scale: 0.98 }] },
            pressedStyle,
          ],
        disabled && { opacity: 0.5 },
      ]}
    >
      {children}
    </Pressable>
  );
}

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24, paddingTop: 16 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Title({ children }: { children: string }) {
  const colors = useThemeColors();
  return (
    <Text style={{ fontSize: 28, fontWeight: '700', color: colors.text, marginBottom: 6 }}>
      {children}
    </Text>
  );
}

export function Subtitle({ children }: { children: string }) {
  const colors = useThemeColors();
  return (
    <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 24, lineHeight: 20 }}>
      {children}
    </Text>
  );
}
