import { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing } from '../../theme';
import { useThemeColors } from '../../theme/ThemeContext';
import { Tap } from './Tap';

export function Field(
  props: TextInputProps & {
    label: string;
    error?: string;
    passwordToggle?: boolean;
  }
) {
  const colors = useThemeColors();
  const { label, style, error, passwordToggle, secureTextEntry, ...rest } = props;
  const [hidden, setHidden] = useState(true);
  const isPassword = passwordToggle || secureTextEntry;

  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>
        {label}
      </Text>
      <View style={{ position: 'relative' }}>
        <TextInput
          placeholderTextColor={colors.muted}
          secureTextEntry={isPassword ? hidden : false}
          style={[
            {
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: error ? colors.danger : colors.border,
              borderRadius: radius.sm,
              paddingHorizontal: 14,
              paddingVertical: 14,
              paddingRight: isPassword ? 44 : 14,
              fontSize: 15,
              color: colors.text,
            },
            style,
          ]}
          {...rest}
        />
        {isPassword && (
          <Tap
            hitSlop={8}
            onPress={() => setHidden((h) => !h)}
            style={{
              position: 'absolute',
              right: 10,
              top: 0,
              bottom: 0,
              justifyContent: 'center',
              width: 36,
              alignItems: 'center',
            }}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.muted}
            />
          </Tap>
        )}
      </View>
      {!!error && (
        <Text style={{ marginTop: 6, fontSize: 12, color: colors.danger }}>{error}</Text>
      )}
    </View>
  );
}
