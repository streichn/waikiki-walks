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
import { useSettings } from '../../store';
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
    if (!w) {
      map.current?.animateToRegion(HOME, 400);
      return;
    }
    const pts = w.stops.filter(onMap).map((s) => ({ latitude: s.lat, longitude: s.lng }));
    if (pts.length) map.current?.fitToCoordinates(pts, { edgePadding: { top: insets.top + 70, right: 50, bottom: 330, left: 50 }, animated: true });
  };

  const start = sel?.stops[0];
  const d = sel ? away(sel) : null;

  return (
    <View style={{ flex: 1 }}>
      <MapView ref={map} style={StyleSheet.absoluteFill} initialRegion={HOME} showsUserLocation userInterfaceStyle={t.dark ? 'dark' : 'light'} showsPointsOfInterests={false}>
        {sel ? <Polyline coordinates={walkPath(sel)} strokeColor={ROUTE_DOTS} strokeWidth={4} lineDashPattern={[2, 8]} /> : null}
        {(sel ? [sel] : walks).flatMap((w) =>
          (sel ? w.stops.filter(onMap) : w.stops.filter(onMap).slice(0, 1)).map((s) => {
            const isStart = s.n === 1;
            return (
              <Marker key={s.id} coordinate={{ latitude: s.lat, longitude: s.lng }} onPress={() => (sel ? undefined : pick(w))} tracksViewChanges={false} zIndex={isStart ? 2 : 1}>
                <View style={[styles.pin, { backgroundColor: w.color }, sel && isStart ? styles.startPin : null]}>
                  <Text style={[styles.pinText, { color: readableOn(w.color) }]}>{sel ? (isStart ? 'Start' : s.n) : walkNo(w.id)}</Text>
                </View>
              </Marker>
            );
          }),
        )}
      </MapView>

      <View style={[styles.top, { top: insets.top + 8, alignItems: 'center' }]}>
        {sel ? (
          <Pressable onPress={() => pick(null)} style={[styles.chip, { backgroundColor: t.card, flexDirection: 'row', gap: 6, alignItems: 'center' }]}>
            <Ionicons name="chevron-back" size={16} color={t.primary} />
            <T style={{ color: t.text, fontFamily: t.font.bodyBold, fontSize: 13 }}>All walks</T>
          </Pressable>
        ) : (
          <View style={[styles.chip, { backgroundColor: t.card }]}>
            <T style={{ color: t.text, fontFamily: t.font.bodySemi, fontSize: 13 }}>Each pin is where a walk starts</T>
          </View>
        )}
      </View>

      {sel && start ? (
        <Card style={[styles.sheet, { bottom: insets.bottom + 150 }]}>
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
      ) : (
        <View style={[styles.rowWrap, { bottom: insets.bottom + 140 }]}>
          <T style={[styles.rowHead, { color: t.text, backgroundColor: t.card }]}>Choose a walk</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 10 }}>
            {list.map((w) => {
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

const styles = StyleSheet.create({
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
