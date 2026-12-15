import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import * as Location from 'expo-location';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hibiscus, Plumeria } from '../components/Flora';
import { Button, T } from '../components/ui';
import { TOUR_STEPS, WalkTour } from '../components/WalkTour';
import { photo, walks } from '../data';
import { TRIAL } from '../config';
import { useSettings } from '../store';
import { AUTHOR, DEDICATION } from '../legal';
import { useTheme } from '../theme';
import { INTRO_VERSION } from '../config';
import { authReady } from '../lib/auth';
import { distanceM, formatDistance } from '../lib/geo';
import { session } from '../lib/session';

// Pages (Nick, 2 and 5 Dec 2026): welcome and the book, how a walk works, getting to the start, settings, signing in,
// and last, choosing a walk, so the welcome ends on a walk. Settings can show it each time the app opens.
const SLIDES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; walk: string; choose?: boolean; tour?: boolean }[] = [
  { icon: 'flower', title: 'Welcome to Waikīkī Walks', body: `Twelve walks through Waikīkī’s past, from the book Waikīkī: Twelve Walks Through Time by ${AUTHOR} Her stories, photographs and maps go with you.`, walk: 'III' },
  { icon: 'walk', title: 'How a walk works', body: 'Tap Begin walk and follow the dotted line from the book’s map. Your phone tells you when you reach a stop and opens its story. Tap the speaker to hear it read, or set the button at the bottom to Auto + voice to hear each stop as you arrive.', walk: 'IV' },
  { icon: 'phone-portrait', title: 'The walk screen', body: '', walk: 'IV', tour: true },
  { icon: 'navigate', title: 'Getting to the start', body: 'Open a walk and tap Get to the start. The map shows you and stop 1, and Directions hands off to your maps app. When you get there, tap Begin walk.', walk: 'VI' },
  { icon: 'options', title: 'Settings and help', body: 'Change the text size, arrival alerts and reading aloud in Settings. Help explains every button. You will find both on the Profile tab.', walk: 'VII' },
  { icon: 'person-circle', title: 'Keep your walks', body: 'Sign in to keep your place, saved stops and purchases on every phone. It is optional: you can sign in later from Profile.', walk: 'I' },
  { icon: 'map', title: 'Choose your walk', body: '', walk: 'II', choose: true },
];
const SIGN_IN = SLIDES.findIndex((x) => x.title === 'Keep your walks');

const trialWalk = walks.find((w) => w.id === TRIAL.walkId);
// What people can do before paying, said once, plainly (the paywall says the rest).
const FREE_LINE = `Free to try: Walk ${TRIAL.walkId}${trialWalk ? `, ${trialWalk.title}` : ''}, stops 1 to ${TRIAL.freeStops}. No account needed.`;

export default function Welcome() {
  const t = useTheme();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const [tip, setTip] = useState(0);
  const list = useRef<FlatList>(null);
  const set = useSettings((s) => s.set);
  const units = useSettings((s) => s.units);
  const atLaunch = useSettings((s) => s.welcomeAtLaunch ?? true);
  session.welcomeShown = true;
  // Walk starts by distance, only if location is already allowed (the welcome never asks).
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  useEffect(() => {
    (async () => {
      const perm = await Location.getForegroundPermissionsAsync().catch(() => null);
      if (!perm?.granted) return;
      const p = (await Location.getLastKnownPositionAsync({ maxAge: 300000 }).catch(() => null)) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null));
      if (p) setHere({ lat: p.coords.latitude, lng: p.coords.longitude });
    })();
  }, []);
  const choices = walks
    .map((w) => ({ w, d: here && w.stops[0] ? distanceM(here, w.stops[0]) : null }))
    .sort((a, b) => (a.w.id === TRIAL.walkId ? -1 : b.w.id === TRIAL.walkId ? 1 : a.d !== null && b.d !== null ? a.d - b.d : 0));
  const open = (id: string) => {
    done();
    setTimeout(() => router.push(`/walk/${id}`), 50);
  };

  const done = (signIn = false) => {
    set({ onboarded: true, introVersion: INTRO_VERSION });
    // Guest first: people explore freely; sign-in is offered here, from Profile, and when buying.
    router.replace('/');
    if (signIn) setTimeout(() => router.push('/auth'), 50);
  };

  const last = i === SLIDES.length - 1;
  const onTour = !!SLIDES[i]?.tour;
  const next = () => {
    // On the walk screen page, Next walks through the tips first (Nick, 14 Dec 2026).
    if (onTour && tip + 1 < TOUR_STEPS.length) return setTip(tip + 1);
    const k = i + 1;
    // With Reduce Motion the page changes without sliding; set the page here because no scroll event follows.
    list.current?.scrollToIndex({ index: k, animated: !reduceMotion });
    setI(k);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {!last ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip"
          accessibilityHint="Skips the introduction and opens the walks"
          hitSlop={12}
          onPress={() => done()}
          style={[styles.skip, { top: insets.top + 8, backgroundColor: t.card, borderColor: t.border }]}
        >
          <T style={{ color: t.text, fontFamily: t.font.bodyBold, fontSize: 16 }}>Skip</T>
        </Pressable>
      ) : null}
      <FlatList
        ref={list}
        style={{ flex: 1 }}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / width))}
        keyExtractor={(s) => s.title}
        renderItem={({ item }) => {
          if (item.tour)
            return (
              <ScrollView style={{ width }} contentContainerStyle={{ paddingTop: insets.top + 60, paddingHorizontal: 24, gap: 10, paddingBottom: 12 }}>
                <Ionicons name={item.icon} size={30} color={t.accent} />
                <T variant="display">{item.title}</T>
                <WalkTour step={tip} onStep={setTip} />
              </ScrollView>
            );
          if (item.choose)
            return (
              <View style={{ width, paddingTop: insets.top + 60, paddingHorizontal: 20, flex: 1 }}>
                <Ionicons name={item.icon} size={30} color={t.accent} />
                <T variant="display" style={{ marginTop: 8 }}>{item.title}</T>
                <T style={{ color: t.textMuted, fontSize: 16, marginTop: 4, marginBottom: 10 }}>
                  {here ? 'Nearest starts first, after the free walk.' : 'Tap a walk to open it. Get to the start is on its page.'}
                </T>
                <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 16 }}>
                  {choices.map(({ w, d }) => (
                    <Pressable
                      key={w.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Walk ${w.id}, ${w.title}${w.id === TRIAL.walkId ? ', free to try' : ''}${d !== null ? `, start ${formatDistance(d, units)} away` : ''}`}
                      onPress={() => open(w.id)}
                      style={[styles.choice, { backgroundColor: t.card, borderColor: w.id === TRIAL.walkId ? t.leaf : t.border }]}
                    >
                      {w.cover ? <Image accessibilityIgnoresInvertColors source={photo(w.cover)} style={styles.thumb} contentFit="cover" /> : null}
                      <View style={{ flex: 1 }}>
                        <T style={{ fontFamily: t.font.bodyBold, fontSize: 16 }} numberOfLines={1}>Walk {w.id} · {w.title}</T>
                        <T variant="small" style={{ color: w.id === TRIAL.walkId ? t.leaf : t.textMuted }} numberOfLines={1}>
                          {[w.id === TRIAL.walkId ? `Free to try: stops 1 to ${TRIAL.freeStops}` : null, d !== null ? `start ${formatDistance(d, units)} away` : null].filter(Boolean).join(' · ') || `${w.stops.length} stops`}
                        </T>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={t.textMuted} />
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            );
          const cover = walks.find((w) => w.id === item.walk)?.cover;
          return (
            <View style={{ width, height: '100%' }}>
              {/* The photo takes whatever height the words leave, so the text never runs under the tick box and Next (Veneeta, 7 Dec 2026) */}
              <View style={{ flex: 1, minHeight: 90 }}>
                {cover ? <Image accessibilityIgnoresInvertColors source={photo(cover)} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
                <LinearGradient colors={['transparent', t.bg]} style={StyleSheet.absoluteFill} />
                <View style={{ position: 'absolute', left: -20, bottom: -10 }}>
                  <Hibiscus size={120} rotate={-10} color={t.palette.hibiscus} />
                </View>
                <View style={{ position: 'absolute', right: 26, bottom: 40 }}>
                  <Plumeria size={56} rotate={30} />
                </View>
              </View>
              {/* Large iPhone text sizes (Veneeta, 10 Dec 2026): the words scroll and the photo shrinks, so nothing hides under the footer. */}
              <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 28, gap: 12, paddingBottom: 8 }}>
                <Ionicons name={item.icon} size={30} color={t.accent} />
                <T variant="display">{item.title}</T>
                <T style={{ color: t.textMuted, fontSize: 17, lineHeight: 25 }}>{item.body}</T>
                {item.title === 'Keep your walks' ? (
                  <View style={[styles.free, { borderColor: t.border, backgroundColor: t.card }]}>
                    <Ionicons name="gift-outline" size={20} color={t.leaf} />
                    <T style={{ flex: 1, color: t.text, fontSize: 16, lineHeight: 22 }}>{FREE_LINE}</T>
                  </View>
                ) : null}
                {item.walk === 'III' ? (
                  <T variant="italic" style={{ color: t.leaf, marginTop: 4 }}>
                    {DEDICATION}
                  </T>
                ) : null}
              </ScrollView>
            </View>
          );
        }}
      />
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {/* Nick, 5 Dec 2026: a tick box on the welcome itself, the same switch as in Settings. */}
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: atLaunch }}
          accessibilityLabel="Show this each time the app opens"
          onPress={() => set({ welcomeAtLaunch: !atLaunch })}
          hitSlop={8}
          style={styles.tick}
        >
          <Ionicons name={atLaunch ? 'checkbox' : 'square-outline'} size={22} color={atLaunch ? t.accent : t.textMuted} />
          <T style={{ color: t.textMuted, fontSize: 15, flexShrink: 1 }}>Show this each time the app opens</T>
        </Pressable>
        <View style={styles.dots} accessible accessibilityLabel={`Page ${i + 1} of ${SLIDES.length}`}>
          {SLIDES.map((_, k) => (
            <View key={k} importantForAccessibility="no" style={[styles.dot, { backgroundColor: k === i ? t.accent : t.border, width: k === i ? 22 : 8 }]} />
          ))}
        </View>
        {i === SIGN_IN && authReady ? (
          <View style={{ gap: 10 }}>
            <Button label="Sign in" onPress={() => done(true)} />
            <Button kind="outline" label="Not now" onPress={next} />
          </View>
        ) : last ? (
          <Button kind="outline" label="Just browse. E hele kākou!" onPress={() => done()} />
        ) : (
          <Button label={onTour && tip + 1 < TOUR_STEPS.length ? 'Next tip' : 'Next'} onPress={next} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 24, gap: 18 },
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center' },
  dot: { height: 8, borderRadius: 4 },
  skip: { position: 'absolute', right: 16, zIndex: 2, borderWidth: 1, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 22 },
  tick: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch', minHeight: 44 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 14, padding: 10, minHeight: 64 },
  thumb: { width: 52, height: 52, borderRadius: 10 },
  free: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 6 },
});
