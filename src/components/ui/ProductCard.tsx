import { ReactNode } from 'react';
import { Image, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Product } from '../../data/products';
import { radius, spacing } from '../../theme';
import { useThemeColors } from '../../theme/ThemeContext';
import { useBrandFonts } from '../../theme/FontProvider';
import { Tap } from './Tap';
import { Badge } from './Badge';

export function ProductCard({
  product,
  width = 148,
  wished,
  onToggleWish,
  style,
}: {
  product: Product;
  width?: number;
  wished?: boolean;
  onToggleWish?: () => void;
  style?: ViewStyle;
}) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  const onSale = !!(product.compareAtPrice && product.compareAtPrice > product.price);

  return (
    <View style={[{ width }, style]}>
      <Tap scrollFriendly onPress={() => router.push(`/product/${product.id}`)}>
        <View
          style={{
            width,
            height: width,
            borderRadius: radius.md,
            overflow: 'hidden',
            backgroundColor: colors.accentSoft,
          }}
        >
          <Image
            source={{ uri: product.image }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          {product.tag ? (
            <View style={{ position: 'absolute', left: 8, top: 8 }}>
              <Badge label={product.tag} tone={onSale ? 'sale' : 'gold'} />
            </View>
          ) : null}
        </View>
      </Tap>
      {onToggleWish && (
        <Tap
          hitSlop={8}
          onPress={onToggleWish}
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: 'rgba(255,255,255,0.94)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name={wished ? 'heart' : 'heart-outline'}
            size={16}
            color={colors.text}
          />
        </Tap>
      )}
      <Tap scrollFriendly onPress={() => router.push(`/product/${product.id}`)}>
        <Text
          numberOfLines={2}
          style={{
            marginTop: 10,
            fontSize: 14,
            lineHeight: 19,
            color: colors.text,
            fontFamily: fonts.sansSemi,
          }}
        >
          {product.name}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
          <Text style={{ fontSize: 13, color: colors.text, fontFamily: fonts.sansMedium }}>
            {product.rating.toFixed(1)}
          </Text>
          <Ionicons name="star" size={12} color={colors.gold} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
          <Text style={{ fontSize: 15, color: colors.text, fontFamily: fonts.sansBold }}>
            ${product.price.toFixed(2)}
          </Text>
          {onSale && (
            <Text
              style={{
                fontSize: 13,
                color: colors.muted,
                textDecorationLine: 'line-through',
                fontFamily: fonts.sans,
              }}
            >
              ${product.compareAtPrice!.toFixed(2)}
            </Text>
          )}
        </View>
      </Tap>
    </View>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const colors = useThemeColors();
  const fonts = useBrandFonts();
  return (
    <View
      style={{
        paddingHorizontal: spacing.lg,
        marginTop: 22,
        marginBottom: 14,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 22, color: colors.text, fontFamily: fonts.sansBold }}>
          {title}
        </Text>
        {!!subtitle && (
          <Text
            style={{
              marginTop: 4,
              fontSize: 13,
              color: colors.muted,
              fontFamily: fonts.sans,
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>
      {actionLabel && onAction ? (
        <Tap onPress={onAction}>
          <Text style={{ fontSize: 13, color: colors.gold, fontFamily: fonts.sansSemi }}>
            {actionLabel}
          </Text>
        </Tap>
      ) : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.md,
          marginBottom: spacing.sm,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
