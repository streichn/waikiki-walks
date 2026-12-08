import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActiveWalkBar } from '../../components/ActiveWalkBar';
import { useSettings } from '../../store';
import { INTRO_VERSION } from '../../config';
import { session } from '../../lib/session';
import { useTheme } from '../../theme';

export default function TabLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const onboarded = useSettings((s) => s.onboarded);
  const introVersion = useSettings((s) => s.introVersion ?? 0);
  // First launch, and once more whenever the welcome slides change (Nick, 4 Dec 2026: testers installed before they existed).
  const welcomeAtLaunch = useSettings((s) => s.welcomeAtLaunch ?? true);
  if (!onboarded || introVersion < INTRO_VERSION) return <Redirect href="/welcome" />;
  // "Show each time the app opens" (on by default; untick it on the welcome or in Settings): once per launch.
  if (welcomeAtLaunch && !session.welcomeShown) return <Redirect href="/welcome" />;
  const tabH = 58 + insets.bottom;
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: t.accent,
          tabBarInactiveTintColor: t.textMuted,
          tabBarStyle: { backgroundColor: t.card, borderTopColor: t.border, height: tabH, paddingTop: 6 },
          tabBarLabelStyle: { fontFamily: t.font.bodySemi, fontSize: 11 },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Walks', tabBarIcon: ({ color, size }) => <Ionicons name="flower" size={size} color={color as string} /> }} />
        <Tabs.Screen name="explore" options={{ title: 'Map', tabBarIcon: ({ color, size }) => <Ionicons name="map" size={size} color={color as string} /> }} />
        <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: ({ color, size }) => <Ionicons name="heart" size={size} color={color as string} /> }} />
        {/* Nick, 8 Dec 2026: the last tab holds the book's opening pages, help and settings as well as the account, so it is "Info", not "Profile". */}
        <Tabs.Screen name="profile" options={{ title: 'Info', tabBarIcon: ({ color, size }) => <Ionicons name="information-circle" size={size} color={color as string} /> }} />
      </Tabs>
      <ActiveWalkBar bottom={tabH + 8} />
    </View>
  );
}
