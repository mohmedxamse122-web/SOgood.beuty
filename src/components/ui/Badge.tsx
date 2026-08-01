import { Text, View, ViewStyle } from 'react-native';
import { radius } from '../../theme';
import { useThemeColors } from '../../theme/ThemeContext';
import { useBrandFonts } from '../../theme/FontProvider';
import { Tap } from './Tap';

type Tone = 'neutral' | 'gold' | 'green' | 'sale';

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: Tone;
}) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const bg =
    tone === 'gold'
      ? colors.goldSoft
      : tone === 'green'
        ? colors.softGreenSoft
        : tone === 'sale'
          ? colors.softGreenSoft
          : colors.accentSoft;
  const fg =
    tone === 'gold'
      ? colors.gold
      : tone === 'green' || tone === 'sale'
        ? colors.softGreen
        : colors.text;

  return (
    <View
      style={{
        backgroundColor: bg,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: radius.sm,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ fontSize: 10, letterSpacing: 0.4, color: fg, fontFamily: fonts.sansSemi }}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  style,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  return (
    <Tap
      onPress={onPress}
      style={[
        {
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 22,
          backgroundColor: selected ? colors.accent : colors.accentSoft,
          borderWidth: 1,
          borderColor: selected ? colors.accent : colors.border,
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: 13,
          color: selected ? (colors.text === colors.accent ? colors.bg : '#FFF') : colors.text,
          fontFamily: fonts.sansMedium,
        }}
      >
        {label}
      </Text>
    </Tap>
  );
}

export function Skeleton({
  width,
  height,
  style,
}: {
  width: number | `${number}%`;
  height: number;
  style?: ViewStyle;
}) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius: radius.md,
          backgroundColor: colors.accentSoft,
        },
        style,
      ]}
    />
  );
}

export function EmptyState({
  title,
  body,
  actionLabel,
  onAction,
}: {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  return (
    <View style={{ padding: 24, alignItems: 'center' }}>
      <Text
        style={{
          fontSize: 22,
          color: colors.text,
          fontFamily: fonts.display,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      {!!body && (
        <Text
          style={{
            marginTop: 10,
            fontSize: 14,
            lineHeight: 22,
            color: colors.muted,
            textAlign: 'center',
            fontFamily: fonts.sans,
            maxWidth: 300,
          }}
        >
          {body}
        </Text>
      )}
      {actionLabel && onAction ? (
        <Tap
          onPress={onAction}
          style={{
            marginTop: 20,
            backgroundColor: colors.accent,
            paddingHorizontal: 22,
            paddingVertical: 14,
            borderRadius: radius.sm,
          }}
        >
          <Text
            style={{
              color: colors.text === colors.accent ? colors.bg : '#FFF',
              fontFamily: fonts.sansSemi,
              fontSize: 14,
            }}
          >
            {actionLabel}
          </Text>
        </Tap>
      ) : null}
    </View>
  );
}

/** Lightweight toast placeholder — call sites can swap later */
export function ToastStub({ message }: { message: string }) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  if (!message) return null;
  return (
    <View
      style={{
        position: 'absolute',
        left: 24,
        right: 24,
        bottom: 40,
        backgroundColor: colors.accent,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: radius.md,
      }}
    >
      <Text
        style={{
          color: colors.text === colors.accent ? colors.bg : '#FFF',
          textAlign: 'center',
          fontFamily: fonts.sansMedium,
        }}
      >
        {message}
      </Text>
    </View>
  );
}
