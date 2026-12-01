import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Linking, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hibiscus } from '../../../components/Flora';
import { FunFacts } from '../../../components/FunFacts';
import { StopText } from '../../../components/StopText';
import { BookMapPane, type Layer, MapLayerButton, ZoomButtons } from '../../../components/MapControls';
import { Button, Chip, IconButton, Segmented, T, tap } from '../../../components/ui';
import { WalkInfoBox } from '../../../components/WalkInfoBox';
import { WalkMap, type WalkMapHandle } from '../../../components/WalkMap';
import { TRIAL } from '../../../config';
import { getWalk, onMap, photo, walkNo } from '../../../data';
import type { Stop } from '../../../data/types';
import { canOpenStop, canStartWalk, ownsWalk, useIsPro } from '../../../lib/access';
import { beginWalkOrSwitch } from '../../../lib/endWalk';
import { walkingDirectionsUrl } from '../../../lib/geo';
import { stop as stopSpeech } from '../../../lib/narration';
import { useProgress } from '../../../store';
import { readableOn, useTheme } from '../../../theme';

type Mode = 'read' | 'map';

export default function WalkOverview() {
  const { id, stop: stopParam, mode: modeParam } = useLocalSearchParams<{ id: string; stop?: string; mode?: string }>();
  const walk = getWalk(id)!;
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isPro = useIsPro();
  // Her book map shows for the free walk and any walk that is open: a pass, or the walk bought on its own (Nick, 30 Nov 2026).
  const bookOk = !!walk?.bookMap && (isPro || ownsWalk(walk.id) || walk.id === TRIAL.walkId);
  const lastOpen = walk ? walk.stops.reduce((k, _s, i) => (canOpenStop(walk.id, i, isPro) ? i : k), -1) : -1;
  const prog = useProgress((s) => s.progress[walk.id]);
  const activeId = useProgress((s) => s.activeWalkId);
  const [mode, setMode] = useState<Mode>(modeParam === 'map' ? 'map' : 'read');
  const [focus, setFocus] = useState(stopParam ? Number(stopParam) : 0);
  const [layer] = useState<Layer>('standard'); // street map only; satellite dropped as redundant (Nick, 19 Nov 2026)
  const [bookMap, setBookMap] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const mapRef = useRef<WalkMapHandle>(null);
  const cards = useRef<FlatList<Stop>>(null);
  const locked = (i: number) => !canOpenStop(walk.id, i, isPro);

  // A link to a specific stop (map pin, notification, camera match) opens that stop's page, or the map.
  useEffect(() => {
    if (stopParam === undefined) return;
    const i = Number(stopParam);
    if (modeParam === 'map') showOnMap(i);
    else router.push(`/walk/${walk.id}/stop/${i}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopParam, modeParam]);

  // Text and map are linked: choosing a stop in one jumps to it in the other.
  const showOnMap = (i: number) => {
    setFocus(i);
    setMode('map');
    setTimeout(() => {
      mapRef.current?.focusStop(i);
      cards.current?.scrollToIndex({ index: i, animated: true });
    }, 250);
  };
  const readStop = (i: number) => {
    setFocus(i);
    router.push(`/walk/${walk.id}/stop/${i}`);
  };

  const begin = () => {
    if (!canStartWalk(walk.id, isPro)) return router.push({ pathname: '/paywall', params: { walk: walk.id } });
    beginWalkOrSwitch(walk.id, () => router.push(`/walk/${walk.id}/go`));
  };
  const resuming = prog && !prog.finishedAt && prog.visited.length > 0;
  const isActive = activeId === walk.id;
  // Like VoiceMap's "Get Directions": hand off to the maps app to reach stop 1. Only when her map prints stop 1.
  const first = walk.stops[0];
  const startOnMap = !!first && onMap(first);
  const directionsToStart = () => {
    if (startOnMap) Linking.openURL(walkingDirectionsUrl(first, Platform.OS)).catch(() => undefined);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {mode === 'read' ? (
        <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 130 }}>
          <View style={styles.hero}>
            {walk.cover ? <Image accessibilityIgnoresInvertColors source={photo(walk.cover)} style={StyleSheet.absoluteFill} contentFit="cover" /> : <View style={[StyleSheet.absoluteFill, { backgroundColor: walk.color }]} />}
            <LinearGradient colors={['rgba(0,0,0,0.35)', 'transparent', t.bg]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
            <View style={styles.heroFlower}>
              <Hibiscus size={110} rotate={25} opacity={0.9} color={t.palette.hibiscus} />
            </View>
          </View>
          <View style={{ paddingHorizontal: 20, marginTop: -70, gap: 12 }}>
            <View style={[styles.roman, { backgroundColor: walk.color }]}>
              <T style={{ color: '#fff', fontFamily: t.font.display, fontSize: 16 }}>Walk {walkNo(walk.id)}</T>
            </View>
            <T variant="display">{walk.title}</T>
            {walk.theme ? (
              <T variant="italic" style={{ color: t.leaf, fontSize: 19 }}>
                {walk.theme}
              </T>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {walk.facts.distance ? <Chip icon="footsteps" label={walk.facts.distance} /> : null}
              {walk.facts.duration ? <Chip icon="time" label={walk.facts.duration} /> : null}
              <Chip icon="location" label={`${walk.stops.length} stops`} />
              {walk.id === TRIAL.walkId && !isPro ? <Chip icon="gift" color={t.goldInk} label={`First ${TRIAL.freeStops} free`} /> : null}
            </View>
            {startOnMap ? (
              <Pressable
                onPress={directionsToStart}
                accessibilityRole="link"
                accessibilityLabel={`Directions to the start: stop 1, ${first.title}`}
                accessibilityHint="Opens your maps app with walking directions"
                style={[styles.startRow, { backgroundColor: t.card, borderColor: t.border }]}
              >
                <Ionicons name="navigate-circle" size={28} color={t.primary} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontFamily: t.font.bodyBold, fontSize: 16 }}>Directions to the start</T>
                  <T variant="small" numberOfLines={2}>Stop 1, {first.title}</T>
                </View>
                <Ionicons name="open-outline" size={18} color={t.textMuted} />
              </Pressable>
            ) : null}
            <StopText blocks={walk.intro} stopId={`${walk.id}-intro`} />
            <WalkInfoBox rows={walk.info} />
            <FunFacts walkId={walk.id} />
          </View>

          <View style={{ paddingHorizontal: 20, paddingTop: 26, gap: 8 }}>
            <T variant="title" style={{ fontSize: 22 }}>The stops</T>
            <T variant="small">Tap a stop to read it, then swipe or use Next to go through them one at a time.</T>
            {walk.stops.map((s, i) => {
              const seen = prog?.visited.includes(i);
              return (
                <Pressable key={s.id} onPress={() => readStop(i)} accessibilityRole="button" accessibilityLabel={`Stop ${s.n}, ${s.title}${locked(i) ? ', locked' : ''}`} style={[styles.row, { backgroundColor: t.card, borderColor: t.border }]}>
                  <View style={[styles.num, { backgroundColor: locked(i) ? t.lockedFill : walk.color }]}>
                    <T style={{ color: locked(i) ? '#FFFFFF' : readableOn(walk.color), fontFamily: t.font.bodyBold }}>{s.n}</T>
                  </View>
                  <View style={{ flex: 1 }}>
                    <T style={{ fontFamily: t.font.bodyBold, fontSize: 16 }} numberOfLines={2}>{s.title}</T>
                    {s.subtitle ? <T variant="small" style={{ fontStyle: 'italic' }} numberOfLines={1}>{s.subtitle}</T> : null}
                  </View>
                  <Ionicons name={locked(i) ? 'lock-closed' : seen ? 'checkmark-circle' : 'chevron-forward'} size={20} color={locked(i) ? t.textMuted : seen ? t.leaf : t.primary} />
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          {bookMap && bookOk ? (
            <BookMapPane walk={walk} current={focus} visited={prog?.visited} finished={!!prog?.finishedAt} isLocked={locked} onSelect={(i) => { setFocus(i); cards.current?.scrollToIndex({ index: i, animated: true }); }} topInset={insets.top + 110} bottomInset={230} />
          ) : (
            <WalkMap ref={mapRef} limitTo={lastOpen} walk={walk} current={focus} visited={prog?.visited} finished={!!prog?.finishedAt} isLocked={locked} onSelect={(i) => { setFocus(i); cards.current?.scrollToIndex({ index: i, animated: true }); }} bottomInset={230} mapType={layer} />
          )}
          {bookOk ? (
            <View style={{ position: 'absolute', right: 14, top: insets.top + 64 }}>
              <MapLayerButton book={bookMap} onChange={setBookMap} />
            </View>
          ) : null}
          {!(bookMap && bookOk) ? <ZoomButtons onZoom={(d) => mapRef.current?.zoomBy(d)} bottom={242} /> : null}
          <FlatList
            ref={cards}
            data={walk.stops}
            horizontal
            pagingEnabled={false}
            snapToInterval={width * 0.78 + 12}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            style={[styles.cardRail, { bottom: insets.bottom + 96 }]}
            contentContainerStyle={{ paddingHorizontal: width * 0.11, gap: 12 }}
            getItemLayout={(_, i) => ({ length: width * 0.78 + 12, offset: (width * 0.78 + 12) * i, index: i })}
            initialScrollIndex={focus}
            onMomentumScrollEnd={(e) => {
              const i = Math.round(e.nativeEvent.contentOffset.x / (width * 0.78 + 12));
              setFocus(i);
              mapRef.current?.focusStop(i);
            }}
            keyExtractor={(s) => s.id}
            renderItem={({ item, index }) => (
              <Pressable onPress={() => (locked(index) ? router.push({ pathname: '/paywall', params: { walk: walk.id } }) : readStop(index))} style={[styles.mapCard, { width: width * 0.78, backgroundColor: t.card, borderColor: index === focus ? t.accent : t.border }]}>
                {item.photos[0] && !locked(index) ? <Image accessibilityIgnoresInvertColors source={photo(item.photos[0].file)} style={styles.mapCardImg} contentFit="cover" /> : <View style={[styles.mapCardImg, { backgroundColor: walk.color, alignItems: 'center', justifyContent: 'center' }]}>{locked(index) ? <Ionicons name="lock-closed" size={22} color="#fff" /> : <Hibiscus size={40} color="#fff" opacity={0.7} />}</View>}
                <View style={{ flex: 1 }}>
                  <T variant="label">Stop {item.n}</T>
                  <T variant="h2" numberOfLines={2}>
                    {item.title}
                  </T>
                  <T variant="small" style={{ color: t.primary, marginTop: 4 }}>
                    {locked(index) ? 'Unlock to read' : 'Read this stop'}
                  </T>
                </View>
              </Pressable>
            )}
          />
        </View>
      )}

      <View style={[styles.topBar, { top: insets.top + 6 }]}>
        <IconButton icon="chevron-back" label="Back" onPress={() => { stopSpeech(); router.back(); }} />
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Segmented<Mode>
            value={mode}
            onChange={(m) => (m === 'map' ? showOnMap(focus) : readStop(focus))}
            options={[
              { value: 'read', label: 'Read', icon: 'book' },
              { value: 'map', label: 'Map', icon: 'map' },
            ]}
          />
        </View>
        {mode === 'map' ? <IconButton icon="scan-outline" label="Show all stops" onPress={() => mapRef.current?.fitAll()} /> : null}
      </View>

      <View style={[styles.cta, { paddingBottom: insets.bottom + 12, backgroundColor: mode === 'read' ? t.bg : 'transparent' }]}>
        <Button
          kind={canStartWalk(walk.id, isPro) ? 'primary' : 'accent'}
          icon={canStartWalk(walk.id, isPro) ? 'navigate' : 'lock-open'}
          label={!canStartWalk(walk.id, isPro) ? 'Unlock this walk' : isActive ? 'Return to walk' : prog?.finishedAt ? 'Walk it again' : resuming ? 'Continue walk' : 'Start walk'}
          onPress={begin}
        />
        {prog?.visited.length ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              Alert.alert('Start this walk over?', "This clears the stops you've visited on this walk. Your saved stops stay saved.", [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Start over', style: 'destructive', onPress: () => { if (isActive) stopSpeech(); useProgress.getState().resetWalk(walk.id); } },
              ])
            }
            style={{ alignSelf: 'center', paddingVertical: 8 }}
          >
            <T style={{ fontFamily: t.font.bodyBold, color: t.textMuted, textDecorationLine: 'underline' }}>Start this walk over</T>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 330 },
  heroFlower: { position: 'absolute', right: -24, bottom: 40 },
  roman: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  topBar: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center' },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, },
  startRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, minHeight: 56 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  num: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  lock: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18 },
  cardRail: { position: 'absolute', left: 0, right: 0 },
  mapCard: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 20, borderWidth: 2, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  mapCardImg: { width: 76, height: 76, borderRadius: 14 },
});
