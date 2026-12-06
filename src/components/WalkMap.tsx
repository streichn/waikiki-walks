import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { legPath, onMap, PIN, PIN_HERE, ROUTE_DOTS, SIDE_TRIP, sidePaths, TRAIL, walkPath } from '../data';
import { alongLine, lineUpTo } from '../lib/polyline';
import { distanceM, headingDelta } from '../lib/geo';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';
import type { Walk } from '../data/types';
import { readableOn, useTheme } from '../theme';

export type WalkMapHandle = { focusStop: (i: number) => void; fitAll: (me?: { lat: number; lng: number } | null) => void; recenter: (lat: number, lng: number) => void; follow: (lat: number, lng: number, heading?: number) => void; zoomBy: (dir: 1 | -1) => void; showWith: (i: number, lat: number, lng: number) => void };

type Props = {
  walk: Walk;
  current?: number;
  visited?: number[];
  finished?: boolean; // a completed walk: the whole route shows as walked
  isLocked?: (i: number) => boolean;
  onSelect?: (i: number) => void;
  showsUser?: boolean;
  style?: ViewStyle;
  bottomInset?: number;
  mapType?: 'standard' | 'satellite' | 'hybrid';
  onUserPan?: () => void;
  me?: { lat: number; lng: number } | null; // the walker, for filling in the leg being walked
  limitTo?: number; // last stop index to show (before unlocking, only the stops you can open)
  followMode?: 'off' | 'follow' | 'heading'; // keep the walker centered, as Apple Maps does
  heading?: number | null; // the way the walker is going, for turning the map
};

// Zoom is always set with a region. A camera's `zoom` is read only by Google Maps and `altitude` only by Apple Maps
// (react-native-maps RCTConvert+AirMap.m reads center, pitch, altitude and heading), which is why the walk never
// zoomed in on iPhone (Nick, 6 Dec 2026). A region means the same on both.
const M_PER_DEG = 110574;
const LNG_M = 111320 * Math.cos((21.3 * Math.PI) / 180);
const regionAt = (lat: number, lng: number, tallM: number, wideM = tallM * 0.45): Region => ({ latitude: lat, longitude: lng, latitudeDelta: tallM / M_PER_DEG, longitudeDelta: wideM / LNG_M });
/** Ground view while walking: the walker in the middle and the stop ahead on screen when it is near; 300 to 700 m tall. */
function groundRegion(lat: number, lng: number, aim: { lat: number; lng: number } | null): Region {
  const dy = aim ? Math.abs(aim.lat - lat) * M_PER_DEG : 0;
  const dx = aim ? Math.abs(aim.lng - lng) * LNG_M : 0;
  return regionAt(lat, lng, Math.min(700, Math.max(300, dy * 2.6)), Math.min(380, Math.max(135, dx * 2.6)));
}

/** Numbered pins in walking order with the route drawn between them. */
export const WalkMap = forwardRef<WalkMapHandle, Props>(function WalkMap({ walk, current = -1, visited = [], finished = false, isLocked, onSelect, showsUser = true, style, bottomInset = 0, mapType = 'standard', onUserPan, me, limitTo, followMode = 'off', heading = null }, ref) {
  const t = useTheme();
  const map = useRef<MapView>(null);
  const [mapH, setMapH] = useState(700);
  // How many degrees of latitude the screen shows, for joining pins that would sit on top of each other.
  const [latSpan, setLatSpan] = useState(0.02);
  const coords = useMemo(() => walk.stops.map((s) => ({ latitude: s.lat, longitude: s.lng })), [walk]);
  // Only stops her book map prints get a pin, so this map shows what her map shows.
  const lim = limitTo ?? walk.stops.length - 1;
  const mapCoords = useMemo(() => {
    const c = walk.stops.filter((s, i) => onMap(s) && i <= lim).map((s) => ({ latitude: s.lat, longitude: s.lng }));
    return c.length ? c : [{ latitude: 21.29, longitude: -157.82 }];
  }, [walk, lim]);
  const reached = finished ? walk.stops.length - 1 : Math.max(-1, ...visited);
  const trail = useMemo(() => (reached > 0 ? walkPath(walk, reached) : []), [walk, reached]);
  // The leg toward the current stop fills in along her route up to the walker's nearest point on it, never shrinking.
  const legDone = useRef<Record<string, number>>({});
  let part: { latitude: number; longitude: number }[] = [];
  if (current >= 1 && !visited.includes(current)) {
    const leg = legPath(walk, current - 1);
    if (leg.length > 1) {
      const k = Math.cos((21.3 * Math.PI) / 180);
      const xy = leg.map((c) => ({ x: c.longitude * 111320 * k, y: c.latitude * 110574 }));
      const key = `${walk.id}:${current - 1}`;
      if (me) {
        const r = alongLine(xy, me.lng * 111320 * k, me.lat * 110574);
        if (r.d <= 40 && r.s > (legDone.current[key] ?? 0)) legDone.current[key] = r.s;
      }
      const sd = legDone.current[key] ?? 0;
      if (sd > 0) part = lineUpTo(xy, sd).map((q) => ({ latitude: q.y / 110574, longitude: q.x / (111320 * k) }));
    }
  }
  // Her red route between stops where it was traced, so the line follows streets rather than cutting across.
  const routeCoords = useMemo(() => {
    const p = lim >= walk.stops.length - 1 ? walkPath(walk) : lim > 0 ? walkPath(walk, lim) : [];
    return p.length > 1 ? p : mapCoords;
  }, [walk, mapCoords, lim]);
  const initial: Region = useMemo(() => {
    const lats = mapCoords.map((c) => c.latitude);
    const lngs = mapCoords.map((c) => c.longitude);
    const lat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const lng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
    return { latitude: lat, longitude: lng, latitudeDelta: Math.max(0.006, (Math.max(...lats) - Math.min(...lats)) * 1.5), longitudeDelta: Math.max(0.006, (Math.max(...lngs) - Math.min(...lngs)) * 1.5) };
  }, [mapCoords]);

  // Follow mode moves the camera with the same location feed that draws Apple's blue dot,
  // so the dot and the map never disagree (Mom saw the dot jump, 1 Dec 2026). Small moves are
  // skipped and each move glides, as in Apple Maps.
  const cam = useRef<{ lat: number; lng: number; head: number | null } | null>(null);
  const followRef = useRef({ mode: followMode, heading });
  followRef.current = { mode: followMode, heading };
  // The stop the walker is heading to: the open stop until they arrive at it, then the next pin on the map.
  const aim = useMemo(() => {
    if (current < 0 || !visited.includes(current)) return current;
    const k = walk.stops.findIndex((x, i) => i > current && i <= lim && onMap(x));
    return k < 0 ? current : k;
  }, [walk, current, visited, lim]);
  // The zoom is set when following starts and when the stop ahead changes (an arrival, or Next), so the stop ahead
  // is in view; between those it stays where the walker pinched it.
  const zoomFor = useRef<number | null>(null);
  const zoomUntil = useRef(0);
  const glide = (lat: number, lng: number, force = false) => {
    const { mode, heading: h } = followRef.current;
    if (mode === 'off') return;
    if (force || zoomFor.current !== aim) {
      zoomFor.current = aim;
      zoomUntil.current = Date.now() + 1200; // let the zoom finish before the camera follows again
      cam.current = null;
      const a = aim >= 0 && walk.stops[aim] && onMap(walk.stops[aim]) ? walk.stops[aim] : null;
      map.current?.animateToRegion(groundRegion(lat, lng, a), 900);
      return;
    }
    if (Date.now() < zoomUntil.current) return;
    const head = mode === 'heading' && h !== null ? h : null;
    const last = cam.current;
    if (last && distanceM(last, { lat, lng }) < 2 && (head === null || last.head === null || Math.abs(headingDelta(last.head, head)) < 6)) return;
    cam.current = { lat, lng, head };
    map.current?.animateCamera({ center: { latitude: lat, longitude: lng }, ...(head !== null ? { heading: head, pitch: 35 } : { heading: 0, pitch: 0 }) }, { duration: 900 });
  };
  const userAt = useRef<{ lat: number; lng: number } | null>(null);
  // Turning in place: rotate the map without waiting for a new position.
  useEffect(() => {
    if (followMode === 'heading' && userAt.current) glide(userAt.current.lat, userAt.current.lng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heading, followMode]);
  // A new stop ahead (an arrival, or Next): re-zoom now instead of waiting for the walker to move.
  useEffect(() => {
    if (followMode !== 'off' && userAt.current) glide(userAt.current.lat, userAt.current.lng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aim]);

  const padding = { top: 80, right: 50, bottom: 60 + bottomInset, left: 50 };
  useImperativeHandle(ref, () => ({
    focusStop: (i) => {
      const c = walk.stops[i] && onMap(walk.stops[i]) ? coords[i] : undefined;
      if (c) map.current?.animateToRegion(regionAt(c.latitude, c.longitude, 350), 600);
    },
    // Apple Maps cameras use altitude, Google Maps cameras use zoom.
    zoomBy: async (dir) => {
      const c = await map.current?.getCamera();
      if (!c) return;
      if (c.altitude) map.current?.animateCamera({ altitude: c.altitude * (dir > 0 ? 0.5 : 2) }, { duration: 250 });
      else if (c.zoom !== undefined) map.current?.animateCamera({ zoom: c.zoom + dir }, { duration: 250 });
    },
    // The walker and one stop on screen together, for getting to the start.
    showWith: (i, lat, lng) => coords[i] && map.current?.fitToCoordinates([coords[i], { latitude: lat, longitude: lng }], { edgePadding: padding, animated: true }),
    // The whole walk; with the walker too when they are within 2.5 km of a stop, so they can see the way to the start.
    fitAll: (me) => {
      const near = me && mapCoords.some((c) => distanceM(me, { lat: c.latitude, lng: c.longitude }) < 2500);
      map.current?.fitToCoordinates(near ? [...mapCoords, { latitude: me.lat, longitude: me.lng }] : mapCoords, { edgePadding: padding, animated: true });
    },
    recenter: (lat, lng) => map.current?.animateToRegion(regionAt(lat, lng, 350), 500),
    // Start following: center on Apple's own reading of the walker if it has one yet.
    follow: (lat, lng) => {
      const at = userAt.current ?? { lat, lng };
      glide(at.lat, at.lng, true);
    },
  }));

  // Pins within about one pin width of a group's first pin join it (only stops next to each other in walking order,
  // never the current stop), so the overview is readable; zoomed in for walking, every stop has its own pin.
  const groups = useMemo(() => {
    const pxPerM = mapH / (latSpan * M_PER_DEG);
    const out: number[][] = [];
    walk.stops.forEach((s, i) => {
      if (!onMap(s) || i > lim) return;
      const g = out[out.length - 1];
      const prev = g?.[g.length - 1];
      const near = g && prev === i - 1 && i !== current && prev !== current && !s.side && !walk.stops[prev].side && distanceM({ lat: s.lat, lng: s.lng }, { lat: walk.stops[g[0]].lat, lng: walk.stops[g[0]].lng }) * pxPerM < 30;
      if (near) g.push(i);
      else out.push([i]);
    });
    return out;
  }, [walk, lim, current, mapH, latSpan]);

  return (
    <MapView
      ref={map}
      style={[StyleSheet.absoluteFill, style]}
      initialRegion={initial}
      showsUserLocation={showsUser}
      mapType={mapType}
      onPanDrag={onUserPan}
      onLayout={(e) => setMapH(e.nativeEvent.layout.height)}
      onRegionChangeComplete={(r) => {
        if (Math.abs(r.latitudeDelta - latSpan) / latSpan > 0.15) setLatSpan(r.latitudeDelta);
      }}
      onUserLocationChange={(e) => {
        const c = e.nativeEvent.coordinate;
        if (!c) return;
        userAt.current = { lat: c.latitude, lng: c.longitude };
        glide(c.latitude, c.longitude);
      }}
      showsMyLocationButton={false}
      showsCompass
      showsPointsOfInterests={false}
      userInterfaceStyle={t.dark ? 'dark' : 'light'}
      mapPadding={{ top: 0, left: 0, right: 0, bottom: bottomInset }}
      onMapReady={() => map.current?.fitToCoordinates(mapCoords, { edgePadding: padding, animated: false })}
    >
      {/* Her route as on her map, a dotted yellow line; the part walked fills in solid blue over it (Nick, 21 Nov 2026) */}
      <Polyline coordinates={routeCoords} strokeColor={ROUTE_DOTS} strokeWidth={5} lineDashPattern={[1, 9]} lineCap="round" />
      {/* The part already walked, solid and bright over the dashed route, so the circuit fills in as you go. */}
      {trail.length > 1 ? <Polyline coordinates={trail} strokeColor={TRAIL} strokeWidth={6} /> : null}
      {sidePaths(walk).filter((_p, k) => walk.stops.indexOf(walk.stops.filter((s) => s.side && onMap(s))[k]) <= lim).map((p, k) => <Polyline key={`side${k}`} coordinates={p} strokeColor={SIDE_TRIP} strokeWidth={3} lineDashPattern={[4, 6]} />)}
      {part.length > 1 ? <Polyline coordinates={part} strokeColor={TRAIL} strokeWidth={6} /> : null}
      {groups.map((g) => {
        if (g.length > 1) {
          // Stops that would sit on top of each other at this zoom share one pin, "6–8"; tapping it zooms in to them.
          const label = g.length === 2 ? `${walk.stops[g[0]].n}, ${walk.stops[g[1]].n}` : `${walk.stops[g[0]].n}–${walk.stops[g[g.length - 1]].n}`;
          const at = { latitude: g.reduce((a, i) => a + coords[i].latitude, 0) / g.length, longitude: g.reduce((a, i) => a + coords[i].longitude, 0) / g.length };
          return (
            <Marker key={`g${g[0]}-${g.length}`} coordinate={at} onPress={() => map.current?.fitToCoordinates(g.map((i) => coords[i]), { edgePadding: { top: 160, right: 120, bottom: 160 + bottomInset, left: 120 }, animated: true })} tracksViewChanges={false} zIndex={2} accessibilityLabel={`Stops ${label}. Tap to zoom in.`}>
              <View style={[styles.pin, styles.group, { backgroundColor: PIN }]}>
                <Text style={styles.pinText}>{label}</Text>
              </View>
              <View style={[styles.tail, { borderTopColor: PIN }]} />
            </Marker>
          );
        }
        const i = g[0];
        const s = walk.stops[i];
        const isCur = i === current;
        const locked = isLocked?.(i);
        // One color for every stop, red for the current one, purple for her side trips (Nick, 21 Nov 2026).
        const bg = isCur ? PIN_HERE : s.side ? SIDE_TRIP : PIN;
        return (
          <Marker key={s.id} coordinate={coords[i]} onPress={() => onSelect?.(i)} tracksViewChanges={false} zIndex={isCur ? 10 : 1} accessibilityLabel={`Stop ${s.n}, ${s.title}`}>
            <View style={[styles.pin, { backgroundColor: bg }]}>
              {locked ? <Ionicons name="lock-closed" size={11} color="#fff" /> : <Text style={styles.pinText}>{s.n}</Text>}
            </View>
            <View style={[styles.tail, { borderTopColor: bg }]} />
          </Marker>
        );
      })}
    </MapView>
  );
});

const styles = StyleSheet.create({
  pin: { minWidth: 28, height: 28, borderRadius: 14, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  pinText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  group: { paddingHorizontal: 8, minWidth: 36 },
  tail: { alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', marginTop: -1 },
});
