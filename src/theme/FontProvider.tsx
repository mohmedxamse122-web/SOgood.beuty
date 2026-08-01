import { ReactNode, createContext, useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import { fonts as brandFonts, fontsFallback } from './fonts';

const FontReadyContext = createContext(false);

export function useBrandFonts() {
  const ready = useContext(FontReadyContext);
  return ready ? brandFonts : fontsFallback;
}

export function FontProvider({ children }: { children: ReactNode }) {
  const [loaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator color="#111111" />
      </View>
    );
  }

  return <FontReadyContext.Provider value>{children}</FontReadyContext.Provider>;
}
