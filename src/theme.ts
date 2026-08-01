export type ThemeColors = {
  bg: string;
  white: string;
  card: string;
  /** Primary brand — near-black CTAs */
  accent: string;
  accentSoft: string;
  text: string;
  muted: string;
  border: string;
  danger: string;
  /** Luxury accents */
  gold: string;
  goldSoft: string;
  softGreen: string;
  softGreenSoft: string;
};

/**
 * SOGOOD luxury palette: black / white / gold / soft green.
 * Rainbow remains only on the word BEAUTY in the logo.
 */
export const lightColors: ThemeColors = {
  bg: '#FFFFFF',
  white: '#FFFFFF',
  card: '#FFFFFF',
  accent: '#111111',
  accentSoft: '#F5F3EF',
  text: '#111111',
  muted: '#6B6B6B',
  border: '#E8E4DC',
  danger: '#C0392B',
  gold: '#B8956C',
  goldSoft: '#F7F1E8',
  softGreen: '#6B8F71',
  softGreenSoft: '#EAF2EC',
};

export const darkColors: ThemeColors = {
  bg: '#0A0A0A',
  white: '#161616',
  card: '#161616',
  accent: '#F5F5F5',
  accentSoft: '#222222',
  text: '#F5F5F5',
  muted: '#9A9A9A',
  border: '#2A2A2A',
  danger: '#E57373',
  gold: '#D4B896',
  goldSoft: '#2A241C',
  softGreen: '#8FB896',
  softGreenSoft: '#1C2420',
};

/** Default light palette for modules that read colors statically */
export const colors = lightColors;

/** @deprecated use colors.accent — kept so old imports don't crash mid-refactor */
export const green = lightColors.softGreen;
export const greenSoft = lightColors.softGreenSoft;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
};

export const typeScale = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  display: 28,
  hero: 34,
};

export const ORDER_STEPS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
] as const;
