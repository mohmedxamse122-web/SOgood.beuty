import { ReactNode } from 'react';
import { ActivityIndicator, Text, ViewStyle } from 'react-native';
import { radius, spacing } from '../../theme';
import { useThemeColors } from '../../theme/ThemeContext';
import { Tap } from './Tap';

type Variant = 'primary' | 'gold' | 'ghost' | 'danger';

export function Button({
  label,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: Variant;
  style?: ViewStyle;
}) {
  const colors = useThemeColors();
  const locked = disabled || loading;

  const bg =
    variant === 'primary'
      ? colors.accent
      : variant === 'gold'
        ? colors.gold
        : variant === 'danger'
          ? colors.danger
          : colors.card;
  const fg =
    variant === 'ghost'
      ? colors.text
      : variant === 'gold'
        ? '#FFFFFF'
        : colors.text === colors.accent
          ? colors.bg
          : '#FFFFFF';
  const border =
    variant === 'ghost'
      ? { borderWidth: 1, borderColor: colors.border }
      : undefined;

  return (
    <Tap
      onPress={onPress}
      disabled={locked}
      hitSlop={4}
      style={{
        backgroundColor: bg,
        borderRadius: radius.sm,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        ...border,
        ...style,
      }}
      pressedStyle={{ opacity: 0.88 }}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={{ color: fg, fontSize: 14, fontWeight: '600', letterSpacing: 0.3 }}>
          {label}
        </Text>
      )}
    </Tap>
  );
}

/** Back-compat aliases */
export function PrimaryButton(props: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return <Button {...props} variant="primary" />;
}

export function GhostButton(props: { label: string; onPress: () => void }) {
  return <Button {...props} variant="ghost" />;
}
