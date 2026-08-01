import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import { useThemeColors } from '../src/theme/ThemeContext';
import { FontProvider } from '../src/theme/FontProvider';
import { useT } from '../src/i18n';
import { AppHelper } from '../src/components/AppHelper';
import { AppStripeProvider } from '../src/components/AppStripeProvider';
import { CloudBootstrap } from '../src/components/CloudBootstrap';

export default function RootLayout() {
  const colors = useThemeColors();
  const t = useT();

  return (
    <FontProvider>
      <AppStripeProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <CloudBootstrap />
            <StatusBar style={colors.bg === '#0A0A0A' ? 'light' : 'dark'} />
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: colors.bg },
                headerTintColor: colors.text,
                headerShadowVisible: false,
                contentStyle: { backgroundColor: colors.bg },
                animation: 'slide_from_right',
                animationDuration: 180,
                freezeOnBlur: true,
                headerTitleStyle: { fontWeight: '600' },
              }}
            >
              <Stack.Screen name="index" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              <Stack.Screen name="phone" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ title: t.logInTitle }} />
              <Stack.Screen name="signup" options={{ title: t.signUpTitle }} />
              <Stack.Screen name="forgot-password" options={{ title: t.forgotTitle }} />
              <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen name="search" options={{ headerShown: false }} />
              <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="cart" options={{ headerShown: false }} />
              <Stack.Screen name="checkout" options={{ headerShown: false }} />
              <Stack.Screen name="confirmation" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen name="track" options={{ headerShown: false }} />
              <Stack.Screen name="notifications" options={{ headerShown: false }} />
              <Stack.Screen name="rewards" options={{ headerShown: false }} />
              <Stack.Screen name="support" options={{ title: t.support }} />
              <Stack.Screen name="settings" options={{ title: t.settings }} />
              <Stack.Screen name="faq" options={{ title: t.faq }} />
              <Stack.Screen name="privacy" options={{ title: t.privacy }} />
              <Stack.Screen name="terms" options={{ title: t.terms }} />
              <Stack.Screen name="edit-profile" options={{ title: t.editProfileTitle }} />
              <Stack.Screen name="addresses" options={{ title: t.addressesTitle }} />
              <Stack.Screen name="visit/index" options={{ headerShown: false, title: t.visitTitle }} />
              <Stack.Screen name="admin/index" options={{ headerShown: false }} />
            </Stack>
            <AppHelper />
          </View>
        </GestureHandlerRootView>
      </AppStripeProvider>
    </FontProvider>
  );
}
