import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, T, tap } from '../../components/ui';
import { TRIAL } from '../../config';
import { onMap, ROUTE_DOTS, walkNo, walkPath, walks } from '../../data';
import type { Walk } from '../../data/types';
import { directionsUrl, distanceM, formatDistance } from '../../lib/geo';
import { useProgress, useSettings } from '../../store';
import { readableOn, useTheme } from '../../theme';

const HOME = { latitude: 21.285, longitude: -157.82, latitudeDelta: 0.065, longitudeDelta: 0.05 };

/**
 * Every walk's start on one map, with a row of walk cards along the bottom (Nick, 5 Dec 2026:
 * "make it very clear how to get to a walk"). Pick a walk from the row or tap its pin: the map
 * shows her line and the start, and the card offers the walk and directions to its start.
 */
export default function Explore() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const units = useSettings((s) => s.units);
  const map = useRef<MapView>(null);
  const [sel, setSel] = useState<Walk | null>(null);
  // Nick, 11 Dec 2026: the panel sits at the bottom (above the walk bar when a walk is on) and tucks away for just the map.
  const [tucked, setTucked] = useState(false);
  const walking = useProgress((s) => !!s.activeWalkId);
  const base = walking ? 84 : 12;
  // Distance to each start, only if location is already allowed (this screen never asks).
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  useEffect(() => {
    (async () => {
      const perm = await Location.getForegroundPermissionsAsync().catch(() => null);
      if (!perm?.granted) return;
      const p = (await Location.getLastKnownPositionAsync({ maxAge: 300000 }).catch(() => null)) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null));
      if (p) setHere({ lat: p.coords.latitude, lng: p.coords.longitude });
    })();
  }, []);
  const away = (w: Walk) => (here && w.stops[0] && onMap(w.stops[0]) ? distanceM(here, w.stops[0]) : null);
  const list = useMemo(
    () => walks.slice().sort((a, b) => (a.id === TRIAL.walkId ? -1 : b.id === TRIAL.walkId ? 1 : (away(a) ?? 0) - (away(b) ?? 0))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [here],
  );

  const pick = (w: Walk | null) => {
    tap();
    setSel(w);
    setCluster(null);
    setTucked(false);
    if (!w) {
      map.current?.animateToRegion(HOME, 400);
      return;
    }
    const pts = w.stops.filter(onMap).map((s) => ({ latitude: s.lat, longitude: s.lng }));
    if (pts.length) map.current?.fitToCoordinates(pts, { edgePadding: { top: insets.top + 70, right: 50, bottom: 300, left: 50 }, animated: true });
  };

  // Starts that would sit on top of each other at this zoom share one pin, listing their walk numbers in order;
  // zoom in and they separate (Nick, 11 and 15 Dec 2026).
  const [span, setSpan] = useState(HOME.latitudeDelta);
  const groups = useMemo(() => {
    const near = span * 111000 * (44 / 700); // about one pin's width, in metres, at this zoom
    const out: { lat: number; lng: number; walks: Walk[] }[] = [];
    for (const w of walks) {
      const s0 = w.stops.find(onMap);
      if (!s0) continue;
      const g = out.find((x) => distanceM({ lat: x.lat, lng: x.lng }, s0) < near);
      if (g) g.walks.push(w);
      else out.push({ lat: s0.lat, lng: s0.lng, walks: [w] });
    }
    return out;
  }, [span]);
  const groupLabel = (ws: Walk[]) => ws.map((w) => walkNo(w.id)).join(' · ');
  const [cluster, setCluster] = useState<Walk[] | null>(null);
  const start = sel?.stops[0];
  const d = sel ? away(sel) : null;

  return (
    <View style={{ flex: 1 }}>
      <MapView ref={map} style={StyleSheet.absoluteFill} initialRegion={HOME} onRegionChangeComplete={(r) => setSpan(r.latitudeDelta)} showsUserLocation userInterfaceStyle={t.dark ? 'dark' : 'light'} showsPointsOfInterests={false}>
        {sel ? <Polyline coordinates={walkPath(sel)} strokeColor={ROUTE_DOTS} strokeWidth={4} lineDashPattern={[2, 8]} /> : null}
        {sel
          ? sel.stops.filter(onMap).map((s) => {
              const isStart = s.n === 1;
              return (
                <Marker key={s.id} coordinate={{ latitude: s.lat, longitude: s.lng }} tracksViewChanges={false} zIndex={isStart ? 2 : 1}>
                  <View style={[styles.pin, { backgroundColor: sel.color }, isStart ? styles.startPin : null]}>
                    <Text style={[styles.pinText, { color: readableOn(sel.color) }]}>{isStart ? 'Start' : s.n}</Text>
                  </View>
                </Marker>
              );
            })
          : groups.map((g) => (
              <Marker key={g.walks.map((w) => w.id).join('-')} coordinate={{ latitude: g.lat, longitude: g.lng }} onPress={() => (g.walks.length === 1 ? pick(g.walks[0]) : (tap(), setTucked(false), setCluster(g.walks), map.current?.animateToRegion({ latitude: g.lat, longitude: g.lng, latitudeDelta: Math.min(0.012, span / 4), longitudeDelta: Math.min(0.012, span / 4) }, 400)))} tracksViewChanges={false} accessibilityLabel={g.walks.length === 1 ? `Walk ${walkNo(g.walks[0].id)} starts here` : `Walks ${groupLabel(g.walks)} start here`}>
                <View style={[styles.pin, { backgroundColor: g.walks.length === 1 ? g.walks[0].color : t.primary }]}>
                  <Text style={[styles.pinText, { color: g.walks.length === 1 ? readableOn(g.walks[0].color) : t.primaryText }]}>{g.walks.length === 1 ? walkNo(g.walks[0].id) : groupLabel(g.walks)}</Text>
                </View>
              </Marker>
            ))}
      </MapView>

      <View style={[styles.top, { top: insets.top + 8, alignItems: 'center' }]}>
        {sel || cluster ? (
          <Pressable onPress={() => { setCluster(null); pick(null); }} style={[styles.chip, { backgroundColor: t.card, flexDirection: 'row', gap: 6, alignItems: 'center' }]}>
            <Ionicons name="chevron-back" size={16} color={t.primary} />
            <T style={{ color: t.text, fontFamily: t.font.bodyBold, fontSize: 13 }}>All walks</T>
          </Pressable>
        ) : null}
      </View>

      {sel && start ? (
        tucked ? (
          <Tab label={`Walk ${walkNo(sel.id)}: ${sel.title}`} bottom={base} onPress={() => setTucked(false)} />
        ) : (
        <Card style={[styles.sheet, { bottom: base }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
            <Pressable onPress={() => pick(null)} accessibilityRole="button" accessibilityLabel="Back to all walks" hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 36 }}>
              <Ionicons name="chevron-back" size={18} color={t.primary} />
              <T style={{ color: t.primary, fontFamily: t.font.bodyBold, fontSize: 14 }}>All walks</T>
            </Pressable>
            <Pressable onPress={() => setTucked(true)} accessibilityRole="button" accessibilityLabel="Hide the panel and show only the map" hitSlop={8} style={{ minHeight: 36, justifyContent: 'center' }}>
              <Ionicons name="chevron-down" size={22} color={t.textMuted} />
            </Pressable>
          </View>
          <T variant="label">Walk {walkNo(sel.id)}</T>
          <T variant="title" style={{ fontSize: 22 }}>
            {sel.title}
          </T>
          <T variant="small">
            Starts at {start.title}
            {d !== null ? ` · ${formatDistance(d, units)} from you` : ''}
          </T>
          <Pressable onPress={() => router.push(`/walk/${sel.id}`)} style={[styles.open, { backgroundColor: t.primary }]}>
            <T style={{ color: t.primaryText, fontFamily: t.font.bodyBold }}>Go to this walk</T>
            <Ionicons name="arrow-forward" size={18} color={t.primaryText} />
          </Pressable>
          {/* Getting to the start: the one place the app hands off to the phone's maps app (Nick, 1 Dec 2026) */}
          {onMap(start) ? (
            <Pressable onPress={() => Linking.openURL(directionsUrl(start, Platform.OS)).catch(() => undefined)} accessibilityRole="link" accessibilityHint="Opens your maps app with directions" style={[styles.open, { marginTop: 8, borderWidth: 1, borderColor: t.border }]}>
              <Ionicons name="navigate-circle" size={20} color={t.primary} />
              <T style={{ color: t.primary, fontFamily: t.font.bodyBold }}>Directions to the start</T>
            </Pressable>
          ) : null}
        </Card>
        )
      ) : tucked ? (
        <Tab label="Choose a walk" bottom={base} onPress={() => setTucked(false)} />
      ) : (
        <View style={[styles.rowWrap, { bottom: base }]}>
          {/* Just a down arrow on the right to tuck the row away (Nick, 15 Dec 2026) */}
          <Pressable onPress={() => setTucked(true)} accessibilityRole="button" accessibilityLabel="Hide the walks and show only the map" hitSlop={8} style={[styles.rowHeadBox, { backgroundColor: t.card }]}>
            <Ionicons name="chevron-down" size={20} color={t.textMuted} />
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 10 }}>
            {(cluster ? list.filter((w) => cluster.includes(w)) : list).map((w) => {
              const dw = away(w);
              return (
                <Pressable key={w.id} onPress={() => pick(w)} accessibilityRole="button" accessibilityLabel={`Walk ${walkNo(w.id)}, ${w.title}${dw !== null ? `, start ${formatDistance(dw, units)} away` : ''}`} style={[styles.walkCard, { backgroundColor: t.card, borderColor: t.border }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={[styles.dot, { backgroundColor: w.color }]}>
                      <Text style={[styles.dotText, { color: readableOn(w.color) }]}>{walkNo(w.id)}</Text>
                    </View>
                    {w.id === TRIAL.walkId ? <T style={{ color: t.leaf, fontFamily: t.font.bodyBold, fontSize: 11 }}>Free to try</T> : null}
                  </View>
                  <T numberOfLines={2} style={{ color: t.text, fontFamily: t.font.bodyBold, fontSize: 14, marginTop: 6 }}>
                    {w.title}
                  </T>
                  <T variant="small" style={{ marginTop: 2 }}>
                    {dw !== null ? `Start ${formatDistance(dw, units)} away` : `${w.stops.length} stops`}
                  </T>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function Tab({ label, bottom, onPress }: { label: string; bottom: number; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}. Show the panel`} style={[styles.tab, { bottom, backgroundColor: t.card }]}>
      <Ionicons name="chevron-up" size={22} color={t.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { position: 'absolute', alignSelf: 'center', maxWidth: '86%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minWidth: 64, minHeight: 40, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
  rowHeadBox: { alignSelf: 'flex-end', marginRight: 14, justifyContent: 'center', minWidth: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, minHeight: 32 },
  top: { position: 'absolute', left: 0, right: 0 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  pin: { minWidth: 30, height: 30, borderRadius: 15, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  startPin: { height: 34, borderRadius: 17, paddingHorizontal: 10, borderWidth: 3 },
  pinText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  sheet: { position: 'absolute', left: 14, right: 14, gap: 4 },
  open: { marginTop: 10, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 22 },
  rowWrap: { position: 'absolute', left: 0, right: 0, gap: 8 },
  rowHead: { alignSelf: 'flex-start', marginLeft: 14, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, fontSize: 13, fontWeight: '700', overflow: 'hidden' },
  walkCard: { width: 168, padding: 12, borderRadius: 16, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  dot: { minWidth: 28, height: 22, borderRadius: 11, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  dotText: { fontWeight: '800', fontSize: 11 },
});
