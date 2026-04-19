import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useUserStore } from '@/store/useUserStore';
import { useRouter, useSegments } from 'expo-router';
import 'react-native-reanimated';

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const DrunkvaTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#FF8C00',
    background: '#0A0A0A',
    card: '#111111',
    text: '#F5F5F5',
    border: '#222222',
    notification: '#FF4500',
  },
};

export default function RootLayout() {
  const segments = useSegments();
  const router = useRouter();
  const { isRegistered } = useUserStore();
  
  const [fontsLoaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (!fontsLoaded) return;

    // Safety timeout to hide splash screen if something hangs
    const timeout = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 1500);

    const inAuthGroup = segments[0] === 'login';

    if (!isRegistered && !inAuthGroup) {
      router.replace('/login');
    } else if (isRegistered && inAuthGroup) {
      router.replace('/(tabs)');
    }
    
    if (fontsLoaded) {
      clearTimeout(timeout);
      SplashScreen.hideAsync().catch(() => {});
    }

    return () => clearTimeout(timeout);
  }, [isRegistered, segments, fontsLoaded]);

  // Don't return null if initialized but just waiting for redirect
  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <ThemeProvider value={DrunkvaTheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0A' },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="login" />
          <Stack.Screen 
            name="session/active" 
            options={{ 
              animation: 'slide_from_bottom',
              gestureEnabled: false,
            }} 
          />
          <Stack.Screen 
            name="session/summary" 
            options={{ 
              animation: 'fade',
              gestureEnabled: false,
            }} 
          />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
