import { Image, ImageStyle, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Product } from '../data/products';
import { colors } from '../theme';

type Props = {
  product: Product;
  height?: number;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  showInfo?: boolean;
  compact?: boolean;
};

export function ProductPhoto({
  product,
  height = 140,
  style,
  imageStyle,
  showInfo = true,
  compact = false,
}: Props) {
  return (
    <View style={[styles.wrap, { height }, style]}>
      <Image
        source={{ uri: product.image }}
        style={[styles.image, imageStyle]}
        resizeMode="cover"
        fadeDuration={0}
      />
      <View style={styles.overlay} />
      {!!product.tag && (
        <View style={[styles.tag, { backgroundColor: product.accent }]}>
          <Text style={styles.tagText}>{product.tag}</Text>
        </View>
      )}
      {showInfo && (
        <View style={[styles.info, compact && styles.infoCompact]}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.name} numberOfLines={compact ? 1 : 2}>
            {product.name}
          </Text>
          <Text style={styles.meta}>
            ${product.price.toFixed(2)} · ★ {product.rating}
          </Text>
        </View>
      )}
    </View>
  );
}

export function ProductThumb({ product, size = 56 }: { product: Product; size?: number }) {
  if (!product.image) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: 12,
          backgroundColor: product.accent || colors.accentSoft,
        }}
      />
    );
  }
  return (
    <Image
      source={{ uri: product.image }}
      style={{ width: size, height: size, borderRadius: 12, backgroundColor: colors.accentSoft }}
      resizeMode="cover"
      fadeDuration={0}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.accentSoft,
  },
  image: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(18,18,18,0.38)',
  },
  tag: {
    position: 'absolute',
    top: 10,
    left: 10,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  info: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
  },
  infoCompact: {
    left: 10,
    right: 10,
    bottom: 10,
  },
  category: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  meta: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
