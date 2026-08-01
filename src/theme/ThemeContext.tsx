import { createContext, useContext } from 'react';
import { darkColors, lightColors, ThemeColors } from '../theme';
import { useAppStore } from '../store';

const ThemeContext = createContext<ThemeColors>(lightColors);

export function useTheme() {
  return useContext(ThemeContext);
}

export function useThemeColors(): ThemeColors {
  const darkMode = useAppStore((s) => s.settings.darkMode);
  return darkMode ? darkColors : lightColors;
}

export { ThemeContext };
