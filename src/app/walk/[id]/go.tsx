import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, AppState, Linking, PanResponder, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OfflineNote } from '../../../components/OfflineNote';
import { BookMapPane, type FollowMode, type Layer, LocateButton, MapLayerButton, nextFollow, ZoomButtons } from '../../../components/MapControls';
import { LocationPrimer } from '../../../components/LocationPrimer';
import { PhotoStrip } from '../../../components/Photos';
import { StopText } from '../../../components/StopText';
import { Button, IconButton, T, tap } from '../../../components/ui';
import { WalkCoach, type CoachStep } from '../../../components/WalkCoach';
import { WalkMap, type WalkMapHandle } from '../../../components/WalkMap';
import { getWalk, walkNo, onMap } from '../../../data';
import { advance, buildRoute } from '../../../lib/route';
import { canOpenStop, ownsWalk, useIsPro } from '../../../lib/access';
import { TRIAL } from '../../../config';
import { bearingDeg, distanceM, formatDistance, hawaiianDirection, headingDelta, makeSmoother, walkMinutes } from '../../../lib/geo';
import { smoothHeading } from '../../../lib/lens';
import { confirmEndWalk, endWalkNow } from '../../../lib/endWalk';
import * as LiveActivity from '../../../lib/liveActivity';
import { listen, pause as pauseSpeech, play, playArrival, stop as stopSpeech, togglePause, useNarration } from '../../../lib/narration';
import { advanceBackground, requestPermissions, startBackground, stopBackground, watchForeground } from '../../../lib/tracking';
import { navModeOf, navModeSettings, type NavMode, useProgress, useSettings } from '../../../store';
import { useTheme } from '../../../theme';

/** Resting heights of the stop sheet, as in Apple Maps: a peek over the map, half, or full. */
type Detent = 'peek' | 'half' | 'full';

export default function ActiveWalk() {
  const { id, stop: stopParam } = useLocalSearchParams<{ id: string; stop?: string }>();
  const walk = getWalk(id)!;
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const isPro = useIsPro();
  // Her book map shows for the free walk and any walk that is open: a pass, or the walk bought on its own (Nick, 30 Nov 2026).
  const bookOk = !!walk?.bookMap && (isPro || ownsWalk(walk.id) || walk.id === TRIAL.walkId);
  const lastOpen = walk ? walk.stops.reduce((k, _s, i) => (canOpenStop(walk.id, i, isPro) ? i : k), -1) : -1;
  const settings = useSettings();
  const margin = settings.sideMargin ?? 20;
  const startWalk = useProgress((s) => s.startWalk);
  const goTo = useProgress((s) => s.goTo);
  const markVisited = useProgress((s) => s.markVisited);
  const endWalk = useProgress((s) => s.endWalk);
  const prog = useProgress((s) => s.progress[walk.id]);
  const speakingId = useNarration((s) => s.speakingStopId);
  const navMode = navModeOf(settings);
  const voiceOn = navMode === 'voice';
  const paused = useNarration((s) => s.paused);
  // Leaving the walk screen pauses the voice; coming back, Resume carries on.
  useFocusEffect(useCallback(() => () => pauseSpeech(), []));

  // Before the first arrival the map shows the whole walk, so the start is easy to find; "I'm here" or an automatic
  // arrival then brings it down to street level, following the walker (Nick, 6 Dec 2026). A walk already under way
  // opens at street level.
  const [follow, setFollow] = useState<FollowMode>(() => (useProgress.getState().progress[walk.id]?.visited?.length ? 'follow' : 'off'));
  const [layer] = useState<Layer>('standard'); // street map only; satellite dropped as redundant (Nick, 19 Nov 2026)
  const [bookMap, setBookMap] = useState(false);
  const [pos, setPos] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  // Which way the walker is going: the GPS course while walking, a steadied compass when standing,
  // and the map only turns for changes of 4 degrees or more, so it does not swing.
  const headRef = useRef<{ shown: number | null; compass: number | null; movingUntil: number }>({ shown: null, compass: null, movingUntil: 0 });
  const showHeading = (h: number) => {
    const r = headRef.current;
    if (r.shown === null || Math.abs(headingDelta(r.shown, h)) >= 4) {
      r.shown = h;
      setHeading(h);
    }
  };
  const [gps, setGps] = useState<'pending' | 'on' | 'off'>('pending');
  const [justArrived, setJustArrived] = useState<number | null>(null);
  const mapRef = useRef<WalkMapHandle>(null);
  const textRef = useRef<ScrollViewInstance>(null);
  const banner = useRef(new Animated.Value(0)).current;
  const dismissBanner = () => {
    banner.stopAnimation();
    Animated.timing(banner, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setJustArrived(null));
  };
  const bannerSwipe = useRef(PanResponder.create({ onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 || Math.abs(g.dx) > 8, onPanResponderRelease: () => dismissBannerRef.current() })).current;
  const dismissBannerRef = useRef(dismissBanner);
  dismissBannerRef.current = dismissBanner;

  // Bottom sheet: the map always fills the screen and the stop text slides up over it.
  const headerBottom = insets.top + 62;
  const [topBlockH, setTopBlockH] = useState(170);
  const [controlsH, setControlsH] = useState(80);
  const snaps = useMemo(() => {
    const peek = topBlockH + controlsH;
    return { peek, half: Math.max(peek + 60, Math.round(height * 0.56)), full: height - headerBottom };
  }, [topBlockH, controlsH, height, headerBottom]);
  const snapsRef = useRef(snaps);
  snapsRef.current = snaps;
  const [detent, setDetent] = useState<Detent>('half');
  const sheetH = useRef(new Animated.Value(Math.round(height * 0.56))).current;
  const hNow = useRef(Math.round(height * 0.56));
  const dragStart = useRef(0);
  useEffect(() => {
    const sub = sheetH.addListener(({ value }) => (hNow.current = value));
    return () => sheetH.removeListener(sub);
  }, [sheetH]);
  const [restH, setRestH] = useState<number | null>(null); // where a slow drag left the panel, between Map, Split and Text
  const panelH = restH ?? snaps[detent];
  const snapTo = (d: Detent) => {
    setDetent(d);
    setRestH(null);
    Animated.spring(sheetH, { toValue: snapsRef.current[d], useNativeDriver: false, bounciness: 0, speed: 16 }).start();
  };
  useEffect(() => {
    setRestH(null);
    sheetH.setValue(snaps[detent]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snaps]);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => {
          dragStart.current = hNow.current;
        },
        onPanResponderMove: (_, g) => {
          const s = snapsRef.current;
          sheetH.setValue(Math.max(s.peek - 30, Math.min(s.full, dragStart.current - g.dy)));
        },
        onPanResponderRelease: (_, g) => {
          const s = snapsRef.current;
          const h = dragStart.current - g.dy;
          let pick: Detent = (['peek', 'half', 'full'] as Detent[]).reduce((a, k) => (Math.abs(s[k] - h) < Math.abs(s[a] - h) ? k : a), 'half');
          if (g.vy > 0.6) pick = h > s.half ? 'half' : 'peek';
          else if (g.vy < -0.6) pick = h < s.half ? 'half' : 'full';
          // Nick, 11 Dec 2026: a slow drag stays where it is let go, unless it is close to Map, Split or Text.
          else if (Math.abs(s[pick] - h) > 70) {
            const rest = Math.max(s.peek, Math.min(s.full, h));
            setDetent('half'); // anywhere in between counts as Split
            setRestH(rest);
            sheetH.setValue(rest);
            return;
          }
          snapTo(pick);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const cycleSheet = () => {
    tap();
    snapTo(detent === 'peek' ? 'half' : detent === 'half' ? 'full' : 'peek');
  };

  const current = prog?.current ?? 0;
  const stop = walk.stops[current];
  const visited = prog?.visited ?? [];
  const arrivedHere = visited.includes(current);

  // Start or resume the walk, then switch on location, background alerts, and the Live Activity.
  // The first time, a short explanation comes before the phone's prompt (LocationPrimer).
  const [primer, setPrimer] = useState(false);
  // First walk in welcome mode: a few tips over the real controls (Nick and Veneeta, 15 Dec 2026)
  const welcomeOn = useSettings((st) => st.welcomeAtLaunch ?? true);
  const coachSeen = useSettings((st) => st.coachSeen ?? false);
  const setSettings = useSettings((st) => st.set);
  const [coach, setCoach] = useState(false);
  useEffect(() => {
    if (welcomeOn && !coachSeen) { const id = setTimeout(() => setCoach(true), 900); return () => clearTimeout(id); }
  }, [welcomeOn, coachSeen]);
  const speakRef = useRef<ComponentRef<typeof View>>(null);
  const panelRef = useRef<ComponentRef<typeof View>>(null);
  const ctrlRef = useRef<ComponentRef<typeof View>>(null);
  const mapBtnRef = useRef<ComponentRef<typeof View>>(null);
  const coachSteps: CoachStep[] = [
    { ref: speakRef, title: 'Hear it read', body: 'Tap the speaker and the stop is read to you. Tap again to pause.' },
    { ref: panelRef, title: 'Slide the panel', body: 'Drag this bar up for more text, or down for more map. The Map, Split and Text buttons do the same.' },
    { ref: ctrlRef, title: 'Getting to the next stop', body: 'The round button chooses what happens when you arrive: wait for you, open the stop, or open it and read it. Then tap I’m here, or Next stop, to move on.' },
    { ref: mapBtnRef, title: 'Maps', body: 'The top button follows you. The one under it switches between her book map and the street map.' },
  ];
  const live = useRef<{ started: boolean; unmounted: boolean; watch?: Location.LocationSubscription; head?: Location.LocationSubscription }>({ started: false, unmounted: false });
  const gpsRef = useRef(gps);
  gpsRef.current = gps;

  const beginTracking = async () => {
    if (live.current.started) return;
    const perm = await requestPermissions();
    if (!perm.foreground) return setGps('off');
    if (live.current.started || live.current.unmounted) return;
    live.current.started = true;
    setGps('on');
    const idx = useProgress.getState().progress[walk.id]?.current ?? 0;
    await startBackground(walk, idx).catch(() => undefined);
    LiveActivity.start(walk, idx);
    const smooth = makeSmoother();
    const watch = await watchForeground((p) => {
      const q = smooth(p.coords.latitude, p.coords.longitude, p.coords.accuracy ?? 50, p.timestamp || Date.now());
      if (q) setPos(q);
      const course = p.coords.heading ?? -1;
      if ((p.coords.speed ?? 0) >= 0.7 && course >= 0) {
        headRef.current.movingUntil = Date.now() + 4000;
        showHeading(course);
      }
    });
    const head = await Location.watchHeadingAsync((h) => {
      const r = headRef.current;
      r.compass = smoothHeading(r.compass, h.trueHeading >= 0 ? h.trueHeading : h.magHeading);
      if (Date.now() >= r.movingUntil) showHeading(r.compass);
    });
    if (live.current.unmounted) {
      watch.remove();
      head.remove();
      return;
    }
    live.current.watch = watch;
    live.current.head = head;
  };

  useEffect(() => {
    // One walk at a time, however this screen was opened (a link, the lock screen): a different walk
    // still running is ended first, keeping its place, so its alerts, tracking and reading stop.
    const prevId = useProgress.getState().activeWalkId;
    const prev = prevId && prevId !== walk.id ? getWalk(prevId) : undefined;
    if (prev) {
      stopSpeech();
      LiveActivity.end(prev);
    }
    startWalk(walk.id, stopParam ? Number(stopParam) : undefined);
    live.current.unmounted = false;
    (async () => {
      const cur = await Location.getForegroundPermissionsAsync().catch(() => null);
      if (cur && !cur.granted && cur.status === 'undetermined') setPrimer(true);
      else await beginTracking();
    })();
    // Coming back from Settings with location now on: start following without leaving the walk.
    const appSub = AppState.addEventListener('change', async (state) => {
      if (state !== 'active' || gpsRef.current !== 'off') return;
      const now = await Location.getForegroundPermissionsAsync().catch(() => null);
      if (now?.granted) beginTracking();
    });
    return () => {
      live.current.unmounted = true;
      live.current.started = false;
      live.current.watch?.remove();
      live.current.head?.remove();
      appSub.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walk.id]);

  // "Location is off": ask again if the phone still allows it, otherwise open this app's Settings.
  const turnOnLocation = async () => {
    const cur = await Location.getForegroundPermissionsAsync().catch(() => null);
    if (cur?.canAskAgain) beginTracking();
    else Linking.openSettings();
  };

  // Follow mode, as in Apple Maps: the street map follows Apple's own location feed (see WalkMap);
  // this only centers it when following starts.
  const hasPos = pos !== null;
  useEffect(() => {
    if (!pos) return;
    if (follow !== 'off') mapRef.current?.follow(pos.lat, pos.lng);
    // Not arrived anywhere yet: the whole walk, with the walker in view when they are near enough to walk to it.
    else if (!visited.length && !(bookMap && bookOk)) mapRef.current?.fitAll(pos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [follow, hasPos]);

  // Where the walker is along her line, so a route that doubles back does not jump to a later stop (see lib/route.ts).
  const route = useMemo(() => buildRoute(walk), [walk]);
  // Holding the page (Veneeta, 3 Dec 2026: "GPS keeps moving the stop"). Stops can be 80 m apart, so an arrival must not
  // turn the page while she is reading or listening. For a minute after a stop opens (by arrival or by her own tap),
  // and while a stop is being read, a new arrival only shows "Stop N is here" with Open; it opens by itself once the
  // minute is up and nothing is reading. An arrival also needs two readings in a row inside the circle, so one stray
  // GPS fix cannot open a stop.
  const HOLD_MS = 60000;
  const holdUntil = useRef(0);
  const dwell = useRef<{ k: number; n: number }>({ k: -1, n: 0 });
  const [pending, setPending] = useState<number | null>(null);
  const progress = useRef(-1);
  // Arrival detection in the foreground.
  useEffect(() => {
    if (!pos) return;
    if (progress.current < 0) progress.current = Math.max(0, route.stopAt[current] - 300);
    progress.current = advance(route, progress.current, pos);
    if (!settings.arrivalAlerts) return;
    const held = () => Date.now() < holdUntil.current || useNarration.getState().speakingStopId !== null;
    // A stop that came up while the page was held opens once the hold is over.
    if (pending !== null && !held()) {
      const k = pending;
      setPending(null);
      if (!visited.includes(k) && k >= current) return arrive(k);
    }
    let found = -1;
    // Each stop's own radius: one stop's wide radius (a park, a building set back) must not make the next one fire early.
    const slack = Math.min(pos.acc, 30) * 0.5;
    // Check the target stop first, then the next few, in case the walker skipped ahead.
    for (let i = current; i < Math.min(walk.stops.length, current + 4); i++) {
      const radius = (walk.stops[i].radius ?? settings.arrivalRadius) + slack;
      // Only a stop the walker has come to along her line: a later stop by a little slack, the current one by 300 m
      // (her line can pass the same corner more than once, kilometers apart).
      if (progress.current < route.stopAt[i] - radius - (i > current ? 30 : 300)) continue;
      if (visited.includes(i)) continue;
      if (!canOpenStop(walk.id, i, isPro)) break;
      if (walk.stops[i].look) break; // a look-at stop: the walker taps Next through it, so don't skip past it
      if (!onMap(walk.stops[i])) continue; // her map doesn't print it: reached with Next
      // Her pin, or the spot where her dotted line passes it (a number printed beside the line).
      const at = walk.stops[i];
      if (Math.min(distanceM(pos, at), at.line ? distanceM(pos, at.line) : Infinity) <= radius) {
        // Two stops at nearly the same spot on her line: a later one's circle can catch the walker first. If an
        // earlier stop is within 40 m of its own circle, it comes first, so the order holds and nothing is skipped.
        let k = current;
        for (; k < i; k++) {
          const e = walk.stops[k];
          if (visited.includes(k) || e.look || !onMap(e)) continue;
          if (Math.min(distanceM(pos, e), e.line ? distanceM(pos, e.line) : Infinity) <= (e.radius ?? settings.arrivalRadius) + slack + 40) break;
        }
        found = k;
        break;
      }
    }
    // Two readings in a row inside the same stop's circle.
    if (found < 0) { dwell.current = { k: -1, n: 0 }; return; }
    dwell.current = dwell.current.k === found ? { k: found, n: dwell.current.n + 1 } : { k: found, n: 1 };
    if (dwell.current.n < 2) return;
    if (found !== current && held()) { if (pending !== found) setPending(found); return; }
    if (found === current && visited.includes(found)) return;
    arrive(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);

  const arrive = (i: number) => {
    holdUntil.current = Date.now() + HOLD_MS;
    setPending(null);
    dwell.current = { k: -1, n: 0 };
    progress.current = Math.max(progress.current, route.stopAt[i]);
    markVisited(walk.id, i);
    goTo(walk.id, i);
    setJustArrived(i);
    // The arrival banner fades after a few seconds, so screen reader users hear it spoken too.
    AccessibilityInfo.announceForAccessibility(`You've arrived at stop ${walk.stops[i].n}: ${walk.stops[i].title}`);
    LiveActivity.update(walk, i);
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    Animated.sequence([Animated.spring(banner, { toValue: 1, useNativeDriver: true }), Animated.delay(4200), Animated.timing(banner, { toValue: 0, duration: 300, useNativeDriver: true })]).start(() => setJustArrived(null));
    textRef.current?.scrollTo({ y: 0, animated: true });
    if (navModeOf(useSettings.getState()) === 'voice') playArrival(walk.stops[i]);
    // Arriving brings the map down to street level: following the walker, or on the stop itself when there is no
    // position yet ("I'm here" with weak GPS). While already following, WalkMap re-zooms for the stop ahead.
    if (follow === 'off') {
      if (pos) setFollow('follow');
      else mapRef.current?.focusStop(i);
    }
  };

  const go = (i: number) => {
    if (i < 0) return;
    if (i >= walk.stops.length) return finish();
    if (!canOpenStop(walk.id, i, isPro)) return router.push({ pathname: '/paywall', params: { walk: walk.id } });
    tap();
    stopSpeech();
    goTo(walk.id, i);
    holdUntil.current = Date.now() + HOLD_MS;
    if (pending !== null && pending <= i) setPending(null);
    if (!walk.stops[i].look) progress.current = Math.max(progress.current, route.stopAt[i] - 300);
    if (walk.stops[i].look) markVisited(walk.id, i); // looked at from her line: nothing to walk to
    LiveActivity.update(walk, i);
    advanceBackground(walk, i).catch(() => undefined);
    // Show the chosen stop; following the walker resumes when they tap the locate button.
    setFollow('off');
    mapRef.current?.focusStop(i);
    textRef.current?.scrollTo({ y: 0, animated: false });
  };

  // Audio and arrival (Nick, 2 Dec 2026). The speaker on the stop card reads this stop, pauses and resumes; tapping a
  // paragraph reads from there. The button at the bottom only sets what happens when you reach a stop, and never
  // stops a reading: Manual (tap I'm here), Auto (the stop opens), Auto + voice ("You've arrived", then the stop is read).
  // With Auto + voice the speaker is pink, since it is the same voice.
  const [audioHint, setAudioHint] = useState<string | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const say = (hint: string) => {
    setAudioHint(hint);
    AccessibilityInfo.announceForAccessibility(hint);
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setAudioHint(null), 2600);
  };
  const readFrom = (n: number) => {
    if (!stop) return;
    tap();
    if (n <= 0) listen(stop);
    else play(stop, n);
  };
  const NEXT_MODE: Record<NavMode, NavMode> = { manual: 'auto', auto: 'voice', voice: 'manual' };
  const MODE_HINT: Record<NavMode, string> = {
    manual: "Manual: tap I'm here at each stop",
    auto: 'Auto: each stop opens when you arrive',
    voice: "Auto + voice: each stop opens and is read when you arrive",
  };
  const cycleMode = () => {
    tap();
    const m = NEXT_MODE[navMode];
    settings.set(navModeSettings(m));
    say(MODE_HINT[m]);
  };

  // "I'm here" covers weak GPS between tall buildings.
  const manualArrive = () => arrive(current);

  // Finishing lands on the whole walk, its route lit up from where you started to where you ended.
  const finish = () => {
    Alert.alert('Walk complete', `Mahalo for walking ${walk.title}. Your whole route is lit up on the map.`, [
      { text: 'Back to all walks', style: 'cancel', onPress: async () => { await endWalkNow(walk, false, true); router.dismissAll(); } },
      { text: 'See my route', onPress: async () => { await endWalkNow(walk, false, true); router.replace(`/walk/${walk.id}?mode=map`); } },
    ]);
  };

  const end = async (finished = false) => {
    await endWalkNow(walk, false, finished);
    router.back();
  };

  // Ending asks whether to keep the walker's place or start fresh next time.
  const confirmEnd = () => confirmEndWalk(walk, () => router.back());

  const dist = pos && stop && onMap(stop) ? distanceM(pos, stop) : null; // no distance to a stop her map does not place
  const brg = pos && stop ? bearingDeg(pos, stop) : null;
  const rel = brg !== null && heading !== null ? headingDelta(heading, brg) : null;
  const nextLocked = !canOpenStop(walk.id, current + 1, isPro) && current + 1 < walk.stops.length;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={StyleSheet.absoluteFill}>
        {bookMap && bookOk ? (
          <BookMapPane walk={walk} current={current} visited={visited} isLocked={(i) => !canOpenStop(walk.id, i, isPro)} me={pos} heading={heading} onSelect={(i) => go(i)} topInset={insets.top + 110} bottomInset={panelH} follow={follow} />
        ) : (
        <WalkMap ref={mapRef} limitTo={lastOpen} walk={walk} current={current} visited={visited} me={pos} isLocked={(i) => !canOpenStop(walk.id, i, isPro)} onSelect={(i) => go(i)} bottomInset={panelH} mapType={layer} onUserPan={() => setFollow('off')} followMode={follow} heading={heading} />
        )}
      </View>
      {/* Map style at the bottom left and zoom at the bottom right, so the top stays clear for the arrival banner */}
      {detent !== 'full' && !(bookMap && bookOk) ? <ZoomButtons onZoom={(d) => mapRef.current?.zoomBy(d)} bottom={panelH + 12} /> : null}
      {/* Map view and map layers: the same two buttons, in the same place, on the street map and her book map */}
      {detent !== 'full' ? (
        <View ref={mapBtnRef} collapsable={false} style={[styles.mapBtns, { top: insets.top + 64 }]}>
          {/* One button on both maps, in the same place, as in Apple Maps: whole walk, then follow me, then turn with me (Nick, 30 Nov and 1 Dec 2026) */}
          <LocateButton
            mode={follow}
            onPress={() => {
              const m = pos ? nextFollow(follow) : 'off';
              setFollow(m);
              if (m === 'off' && !(bookMap && bookOk)) mapRef.current?.fitAll();
            }}
          />
          {/* Street map or her book map, stacked under the map view button */}
          {bookOk ? <MapLayerButton book={bookMap} onChange={setBookMap} /> : null}
        </View>
      ) : null}

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 6, minHeight: headerBottom }, detent === 'full' && { backgroundColor: t.bg }]}>
        {/* Back to the walks while this one keeps going: alerts stay on and the bar at the bottom shows the stop */}
        <IconButton icon="chevron-back" label="Back, the walk keeps going" onPress={() => router.back()} />
        <View style={[styles.headerPill, { backgroundColor: t.card }]}>
          <T variant="label" numberOfLines={1} fit maxScale={1.3}>
            Walk {walkNo(walk.id)} · {visited.length}/{walk.stops.length}
          </T>
          <T style={{ fontFamily: t.font.display, fontSize: 15 }} numberOfLines={1} fit maxScale={1.3}>
            {walk.title}
          </T>
        </View>
        <IconButton icon="close" label="End walk" onPress={confirmEnd} />
      </View>

      {/* No-signal notice sits under the header, left of the map buttons */}
      {detent !== 'full' ? <OfflineNote hasBookMap={bookOk} style={{ position: 'absolute', top: insets.top + 64, left: 14, right: 72, zIndex: 4 }} /> : null}

      {/* A stop reached while the page was held: open it when ready */}
      {pending !== null && justArrived === null ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Stop ${walk.stops[pending].n} is here. Open it`} onPress={() => { tap(); arrive(pending); }} style={[styles.pendingChip, { top: insets.top + 6, backgroundColor: t.leaf }]}>
          <Ionicons name="location" size={16} color="#fff" />
          <T numberOfLines={1} style={{ color: '#fff', fontFamily: t.font.bodyBold, flexShrink: 1 }}>Stop {walk.stops[pending].n} is here</T>
          <View style={styles.pendingOpen}><T style={{ color: t.leaf, fontFamily: t.font.bodyBold }}>Open</T></View>
        </Pressable>
      ) : null}
      {/* Arrival banner: covers the header row (back arrow to X) for a few seconds rather than the map; tap or swipe up to dismiss (Nick, 1 Dec 2026) */}
      {justArrived !== null ? (
        <Animated.View {...bannerSwipe.panHandlers} style={[styles.arrived, { top: insets.top + 6, backgroundColor: t.leaf, opacity: banner, transform: [{ translateY: banner.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }] }]}>
          <Pressable onPress={dismissBanner} accessibilityRole="button" accessibilityHint="Dismisses this message" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="flower" size={22} color="#fff" />
            <T numberOfLines={2} style={{ color: '#fff', fontFamily: t.font.bodyBold, flex: 1 }}>You've arrived: {walk.stops[justArrived]?.title}</T>
          </Pressable>
        </Animated.View>
      ) : null}

      {audioHint && stop ? (
        <View pointerEvents="none" style={[styles.hintWrap, { bottom: panelH + 10 }]}>
          <View style={[styles.hint, { backgroundColor: t.text }]}>
            <T style={{ color: t.bg, fontFamily: t.font.bodyBold, fontSize: 13, textAlign: 'center' }}>{audioHint}</T>
          </View>
        </View>
      ) : null}

      {/* Stop sheet: drag the top part, or tap the handle, to resize. The text scrolls on its own. */}
      {stop ? (
        <Animated.View style={[styles.sheet, { backgroundColor: t.bg, height: sheetH }, detent === 'full' && { borderTopLeftRadius: 0, borderTopRightRadius: 0, shadowOpacity: 0, elevation: 0 }]}>
          <View {...pan.panHandlers} onLayout={(e) => setTopBlockH(Math.round(e.nativeEvent.layout.height))}>
            <View ref={panelRef} collapsable={false}>
            <Pressable
              onPress={cycleSheet}
              accessibilityRole="adjustable"
              accessibilityLabel="Stop panel size"
              accessibilityValue={{ text: detent === 'peek' ? 'Map' : detent === 'half' ? 'Map and text' : 'Text' }}
              accessibilityHint="Swipe up or down to show more text or more map"
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(e) => {
                const order: Detent[] = ['peek', 'half', 'full'];
                const k = order.indexOf(detent) + (e.nativeEvent.actionName === 'increment' ? 1 : -1);
                if (k >= 0 && k < order.length) snapTo(order[k]);
              }}
              style={styles.grab}
            >
              <View style={[styles.handle, { backgroundColor: t.textMuted, opacity: 0.4 }]} />
            </Pressable>
            <View style={[styles.viewSwitch, { backgroundColor: t.cardAlt }]} accessibilityRole="tablist">
              {([['peek', 'map', 'Map'], ['half', 'albums', 'Split'], ['full', 'reader', 'Text']] as const).map(([d, icon, label]) => (
                <Pressable key={d} accessibilityRole="tab" accessibilityLabel={d === 'half' ? 'Split: map and text' : label} accessibilityState={{ selected: detent === d }} onPress={() => { tap(); snapTo(d); }} style={[styles.viewBtn, detent === d && { backgroundColor: t.card }]}>
                  <Ionicons name={icon} size={13} color={detent === d ? t.primary : t.textMuted} />
                  <T style={{ fontFamily: t.font.bodyBold, fontSize: 13, color: detent === d ? t.primary : t.textMuted }}>{label}</T>
                </Pressable>
              ))}
            </View>
            </View>
            {/* The stop on one card: previous and next on either side, the stop and where it is in two lines (Nick, 30 Nov 2026) */}
            <View style={[styles.nav, { backgroundColor: arrivedHere ? (t.dark ? '#163D27' : '#E6F4E8') : t.card, borderColor: t.border }]}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous stop" disabled={current === 0} onPress={() => go(current - 1)} hitSlop={6} style={[styles.arrowBtn, { backgroundColor: t.cardAlt, opacity: current === 0 ? 0.35 : 1 }]}>
                <Ionicons name="chevron-back" size={20} color={t.primary} />
              </Pressable>
              {/* Read aloud this stop, or stop whatever is playing */}
              {/* Read aloud; while this stop is loaded it is Pause and Resume (Nick, 1 Dec 2026). Tap a paragraph to start from there. */}
              <Pressable ref={speakRef} collapsable={false} accessibilityRole="button" accessibilityLabel={speakingId === stop.id ? (paused ? 'Resume reading' : 'Pause reading') : 'Read this stop aloud'} onPress={() => (speakingId === stop.id ? (tap(), togglePause()) : readFrom(0))} hitSlop={4} style={[styles.arrowBtn, { backgroundColor: speakingId === stop.id ? t.text : voiceOn ? t.accent : t.cardAlt }]}>
                <Ionicons name={speakingId === stop.id ? (paused ? 'play' : 'pause') : 'volume-high'} size={18} color={speakingId === stop.id ? t.bg : voiceOn ? '#fff' : t.accent} />
              </Pressable>
              <View style={{ flex: 1, minWidth: 0 }} accessible accessibilityLabel={`Stop ${stop.n} of ${walk.stops.length}: ${stop.title}`}>
                <T numberOfLines={1} style={{ fontFamily: t.font.bodyBold, fontSize: 16, color: t.text }}>
                  {stop.n} · {stop.title}
                </T>
                {gps === 'off' && !stop.look && !arrivedHere ? (
                  <Pressable onPress={turnOnLocation} accessibilityRole="button" accessibilityHint="Turns on location so the walk can follow you" hitSlop={6}>
                    <T variant="small" numberOfLines={1}>
                      Location off. <T variant="small" style={{ color: t.primary, fontFamily: t.font.bodyBold, textDecorationLine: 'underline' }}>Turn on</T>
                    </T>
                  </Pressable>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    {arrivedHere ? <Ionicons name="checkmark-circle" size={14} color={t.leaf} /> : stop.look ? <Ionicons name="eye-outline" size={14} color={t.textMuted} /> : rel !== null ? (
                      <View style={{ transform: [{ rotate: `${rel}deg` }] }}>
                        <Ionicons name="navigate" size={13} color={t.accent} />
                      </View>
                    ) : null}
                    <T variant="small" numberOfLines={1} style={{ flexShrink: 1 }}>
                      {stop.look ? 'Look from here' : arrivedHere ? "You're here" : dist !== null ? `${formatDistance(dist, settings.units)} · ${walkMinutes(dist)} min${brg !== null ? ` · ${hawaiianDirection(brg)}` : ''}` : 'Finding you…'}
                    </T>
                  </View>
                )}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Next stop" disabled={current >= walk.stops.length - 1} onPress={() => go(current + 1)} hitSlop={6} style={[styles.arrowBtn, { backgroundColor: t.cardAlt, opacity: current >= walk.stops.length - 1 ? 0.35 : 1 }]}>
                <Ionicons name="chevron-forward" size={20} color={t.primary} />
              </Pressable>
            </View>
          </View>

          {/* Map view shows only where you are; the stop text appears at Both and Text. */}
          {detent === 'peek' ? <View style={{ height: 14 }} /> : (
          <ScrollView ref={textRef} style={{ flex: 1, marginTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border }} contentContainerStyle={{ paddingHorizontal: margin, paddingTop: 12, paddingBottom: 48, gap: 14 }}>
            <PhotoStrip photos={stop.photos} height={170} />
            <StopText blocks={stop.blocks} stopId={stop.id} onReadFrom={(n) => readFrom(n + 1)} />
            {stop.geo !== 'verified' && stop.geo !== 'book' ? (
              <T variant="small" style={{ fontStyle: 'italic' }}>
                Pin location is a draft ({stop.geo}). Use "I'm here" if the alert doesn't fire.
              </T>
            ) : null}
            {/* Anyone can flag something wrong or out of date on this stop (Nick, 15 Dec 2026) */}
            <Pressable onPress={() => router.push({ pathname: '/report', params: { stop: stop.id } })} accessibilityRole="button" accessibilityLabel="Report an issue with this stop" hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 44 }}>
              <Ionicons name="flag-outline" size={16} color={t.textMuted} />
              <T variant="small" style={{ textDecorationLine: 'underline' }}>Report an issue with this stop</T>
            </Pressable>
          </ScrollView>
          )}

          {/* Controls */}
          <View onLayout={(e) => setControlsH(Math.round(e.nativeEvent.layout.height))} style={[styles.controlsWrap, { paddingBottom: insets.bottom + 8, backgroundColor: t.bg, borderTopColor: t.border }]}>
            <View ref={ctrlRef} collapsable={false} style={styles.controls}>
            {/* What happens on arrival: Manual, Auto, Auto + voice (Nick, 2 Dec 2026) */}
            {/* Quiet icon button: the icon says the mode, a thin tinted ring marks Auto and Auto + voice (Nick, 7 Dec 2026) */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Arrival: ${navMode === 'manual' ? 'manual' : navMode === 'auto' ? 'auto' : 'auto with voice'}`}
              accessibilityHint="Changes what happens when you reach a stop"
              onPress={cycleMode}
              hitSlop={4}
              style={[styles.audioBtn, { borderColor: navMode === 'voice' ? t.accent : navMode === 'auto' ? t.primary : t.border, backgroundColor: t.card }]}
            >
              <Ionicons name={navMode === 'manual' ? 'hand-left-outline' : 'location'} size={22} color={navMode === 'voice' ? t.accent : navMode === 'auto' ? t.primary : t.textMuted} />
              {navMode === 'voice' ? (
                <View style={[styles.audioBadge, { backgroundColor: t.accent, borderColor: t.card }]}>
                  <Ionicons name="volume-high" size={9} color="#fff" />
                </View>
              ) : null}
            </Pressable>
            {arrivedHere ? (
              <Button
                label={current + 1 >= walk.stops.length ? 'Finish' : nextLocked ? 'Unlock next stop' : 'Next stop'}
                icon={nextLocked ? 'lock-open' : 'arrow-forward'}
                kind={nextLocked ? 'accent' : 'primary'}
                onPress={() => go(current + 1)}
                style={{ flex: 1 }}
              />
            ) : (
              <Button label="I'm here" icon="flag" onPress={manualArrive} style={{ flex: 1 }} />
            )}
            </View>
          </View>
        </Animated.View>
      ) : null}
      {coach && !primer ? <WalkCoach steps={coachSteps} onDone={() => { setCoach(false); setSettings({ coachSeen: true }); }} /> : null}
      <LocationPrimer
        visible={primer}
        onContinue={() => {
          setPrimer(false);
          beginTracking();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pendingChip: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 14, paddingRight: 6, minHeight: 44, borderRadius: 22, zIndex: 20, maxWidth: '90%' },
  pendingOpen: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  header: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingBottom: 6, zIndex: 5 },
  headerPill: { flex: 1, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, elevation: 3 },
  mapBtns: { position: 'absolute', right: 14, gap: 10 },
  arrived: { position: 'absolute', left: 14, right: 14, zIndex: 6, flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: -4 }, elevation: 10, overflow: 'hidden', zIndex: 4 },
  grab: { alignItems: 'center', paddingTop: 6, paddingBottom: 5 },
  handle: { width: 40, height: 5, borderRadius: 3 },
  viewSwitch: { flexDirection: 'row', gap: 3, marginHorizontal: 14, marginBottom: 8, padding: 2, borderRadius: 11 },
  viewBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 3, minHeight: 30, borderRadius: 9 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 12, paddingVertical: 8, paddingHorizontal: 8, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  arrowBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  // Left of the + and - buttons, so the two never overlap (Nick, 11 Dec 2026)
  hintWrap: { position: 'absolute', left: 14, right: 70, alignItems: 'center', zIndex: 7 },
  hint: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14, opacity: 0.92 },
  audioBtn: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  audioBadge: { position: 'absolute', right: -2, bottom: -2, width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  controlsWrap: { paddingHorizontal: 14, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
