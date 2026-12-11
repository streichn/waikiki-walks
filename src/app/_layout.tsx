import { EndWalkPrompt } from '../components/EndWalkPrompt';
import { LibreCaslonText_400Regular, LibreCaslonText_400Regular_Italic, LibreCaslonText_700Bold } from '@expo-google-fonts/libre-caslon-text';
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, useFonts } from '@expo-google-fonts/nunito';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../lib/tracking'; // registers background tasks at startup
import { supabase } from '../lib/auth';
import { initPurchases } from '../lib/purchases';
import { startSync } from '../lib/sync';
import { useAccount } from '../store';
import { useTheme } from '../theme';

export default function RootLayout() {
  const t = useTheme();
  const [loaded] = useFonts({
    LibreCaslonText_400Regular,
    LibreCaslonText_400Regular_Italic,
    LibreCaslonText_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  useEffect(() => {
    const id = useAccount.getState().profile?.id;
    initPurchases(id && id !== 'guest' ? id : undefined);
    startSync();
    const sub = supabase?.auth.onAuthStateChange((_e, session) => {
      if (!session && useAccount.getState().profile?.provider !== 'guest') useAccount.getState().setProfile(undefined);
    });
    return () => {
      sub?.data.subscription.unsubscribe();
    };
  }, []);

  // Tapping an arrival alert opens that stop, including a tap that launched the app
  // from closed (Expo Router pattern). Wait until the screens exist, and forget a
  // handled tap so it doesn't reopen the stop next time.
  useEffect(() => {
    if (!loaded) return;
    const open = (r: Notifications.NotificationResponse | null) => {
      const url = r?.notification.request.content.data?.url;
      if (typeof url !== 'string') return;
      Notifications.clearLastNotificationResponse();
      router.push(url as never);
    };
    open(Notifications.getLastNotificationResponse());
    const tapSub = Notifications.addNotificationResponseReceivedListener(open);
    return () => tapSub.remove();
  }, [loaded]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: t.bg }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: t.bg },
            headerTintColor: t.primary,
            headerTitleStyle: { fontFamily: t.font.display, color: t.text },
            contentStyle: { backgroundColor: t.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Back' }} />
          <Stack.Screen name="walk/[id]/index" options={{ headerShown: false, title: 'Back to walk' }} />
          <Stack.Screen name="walk/[id]/stop/[n]" options={{ headerShown: false, title: 'Back to stop' }} />
          <Stack.Screen name="walk/[id]/go" options={{ headerShown: false, gestureEnabled: false, title: 'Back to walk' }} />
          <Stack.Screen name="paywall" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="auth" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="lens" options={{ presentation: 'fullScreenModal', headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="welcome" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="about" options={{ title: 'About the book' }} />
          <Stack.Screen name="help" options={{ title: 'Help' }} />
          <Stack.Screen name="report" options={{ title: 'Report an issue' }} />
          <Stack.Screen name="credits" options={{ title: 'Credits and copyright' }} />
          <Stack.Screen name="legal" options={{ title: 'Privacy Policy' }} />
        </Stack>
        <EndWalkPrompt />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
