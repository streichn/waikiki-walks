import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { Dimensions, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { legPath, onMap, PIN, PIN_HERE, ROUTE_DOTS, SIDE_TRIP, sidePaths, TRAIL, walkPath } from '../data';
import { distanceM } from '../lib/geo';
import { alongLine, lineUpTo } from '../lib/polyline';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';
import type { Walk } from '../data/types';
import { readableOn, useTheme } from '../theme';

export type WalkMapHandle = { focusStop: (i: number) => void; frameStop: (i: number, me?: { lat: number; lng: number } | null) => void; fitAll: () => void; recenter: (lat: number, lng: number) => void; follow: (lat: number, lng: number, heading?: number, zoom?: number) => void; zoomBy: (dir: 1 | -1) => void };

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
  startAt?: number; // a walk in progress: open on this stop and its neighbours instead of the whole walk
};

/** Numbered pins in walking order with the route drawn between them. */
export const WalkMap = forwardRef<WalkMapHandle, Props>(function WalkMap({ walk, current = -1, visited = [], finished = false, isLocked, onSelect, showsUser = true, style, bottomInset = 0, mapType = 'standard', onUserPan, me, limitTo, startAt }, ref) {
  const t = useTheme();
  const map = useRef<MapView>(null);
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

  const padding = { top: 80, right: 50, bottom: 60 + bottomInset, left: 50 };
  // Walking, the map shows the stop you are heading to with the stop before and after it, close enough that the pins
  // stand apart and her dotted line between them is easy to follow (Nick, 6 Dec 2026: on Walks IX and X the whole-walk
  // view bunched the stops together). Includes the walker when they are near. Street level (16) to close up (18).
  const size = useRef(Dimensions.get('window'));
  const frameFor = (i: number, who?: { lat: number; lng: number } | null) => {
    const on = (j: number) => j >= 0 && j <= lim && walk.stops[j] && onMap(walk.stops[j]);
    if (!on(i)) return null;
    let a = i - 1, b = i + 1;
    while (a >= 0 && !on(a)) a--;
    while (b <= lim && b < walk.stops.length && !on(b)) b++;
    const pts = [i, a, b].filter(on).map((j) => ({ lat: walk.stops[j].lat, lng: walk.stops[j].lng }));
    if (who && distanceM(who, walk.stops[i]) < 500) pts.push(who);
    const k = Math.cos((walk.stops[i].lat * Math.PI) / 180);
    const lats = pts.map((p) => p.lat), lngs = pts.map((p) => p.lng);
    const spanY = (Math.max(...lats) - Math.min(...lats)) * 110574, spanX = (Math.max(...lngs) - Math.min(...lngs)) * 111320 * k;
    const w = Math.max(200, size.current.width - padding.left - padding.right), h = Math.max(160, size.current.height - padding.top - padding.bottom);
    const mpp = Math.max(spanX / w, spanY / h, 1e-6);
    const fit = Math.log2((156543.03 * k) / mpp);
    const zoom = Math.max(16, Math.min(18, fit));
    // Too far apart for street level: keep the stop itself in the middle rather than a point between stops.
    const center = fit >= 16 ? { latitude: (Math.min(...lats) + Math.max(...lats)) / 2, longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2 } : coords[i];
    return { center, zoom };
  };
  // Move to a point at a web-map zoom level. Google Maps cameras take the zoom; Apple Maps cameras ignore it and take an
  // altitude, so on Apple Maps scale the current altitude by how much wider or narrower the view needs to be.
  // Google Maps centres the camera in the part of the map the sheet leaves open (mapPadding); Apple Maps centres it on the
  // whole view, so there the centre moves down by half the sheet to put the point in the middle of what shows.
  const lift = (p: { latitude: number; longitude: number }, metersPerPt: number, heading = 0) => {
    if (Platform.OS !== 'ios' || !bottomInset) return p;
    const m = ((bottomInset - padding.top) / 2) * metersPerPt, h = (heading * Math.PI) / 180;
    const k = Math.cos((p.latitude * Math.PI) / 180);
    return { latitude: p.latitude - (Math.cos(h) * m) / 110574, longitude: p.longitude - (Math.sin(h) * m) / (111320 * k) };
  };
  // Move the camera to a point, at a web-map zoom level when one is given (otherwise the zoom stays as it is). Google Maps
  // cameras take the zoom; Apple Maps cameras ignore it and take an altitude, so there the current altitude is scaled by
  // how much wider or narrower the view needs to be. A heading turns the map to face where the walker faces.
  const moveTo = async (target: { latitude: number; longitude: number }, zoom: number | undefined, duration: number, heading?: number) => {
    const c = await map.current?.getCamera().catch(() => undefined);
    const b = await map.current?.getMapBoundaries().catch(() => undefined);
    const nowLng = b ? Math.abs(b.northEast.longitude - b.southWest.longitude) : 0;
    const nowLat = b ? Math.abs(b.northEast.latitude - b.southWest.latitude) : 0;
    const perPt = zoom !== undefined ? (156543.03 * Math.cos((target.latitude * Math.PI) / 180)) / 2 ** zoom : (nowLat * 110574) / size.current.height;
    const cam: { center: typeof target; heading: number; pitch: number; zoom?: number; altitude?: number } = {
      center: lift(target, perPt || 0, heading ?? 0), heading: heading ?? 0, pitch: heading !== undefined ? 35 : 0,
    };
    if (zoom !== undefined) {
      cam.zoom = zoom;
      if (c?.altitude && nowLng > 0) cam.altitude = c.altitude * (((360 / 2 ** zoom) * (size.current.width / 256)) / nowLng);
    }
    map.current?.animateCamera(cam, { duration });
  };
  const frameStop = (i: number, who?: { lat: number; lng: number } | null, duration = 600) => {
    const f = frameFor(i, who);
    if (f) moveTo(f.center, f.zoom, duration);
  };
  const initial: Region = useMemo(() => {
    const f = startAt !== undefined ? frameFor(startAt, null) : null;
    if (f) {
      const d = (360 / 2 ** f.zoom) * (size.current.width / 256);
      return { ...lift(f.center, (d * 111320 * Math.cos((f.center.latitude * Math.PI) / 180)) / size.current.width), latitudeDelta: d * (size.current.height / size.current.width) * 0.93, longitudeDelta: d };
    }
    const lats = mapCoords.map((c) => c.latitude);
    const lngs = mapCoords.map((c) => c.longitude);
    const lat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const lng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
    return { latitude: lat, longitude: lng, latitudeDelta: Math.max(0.006, (Math.max(...lats) - Math.min(...lats)) * 1.5), longitudeDelta: Math.max(0.006, (Math.max(...lngs) - Math.min(...lngs)) * 1.5) };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapCoords]);

  useImperativeHandle(ref, () => ({
    focusStop: (i) => {
      const c = walk.stops[i] && onMap(walk.stops[i]) ? coords[i] : undefined;
      if (c) moveTo(c, 17, 600);
    },
    // Apple Maps cameras use altitude, Google Maps cameras use zoom.
    zoomBy: async (dir) => {
      const c = await map.current?.getCamera();
      if (!c) return;
      if (c.altitude) map.current?.animateCamera({ altitude: c.altitude * (dir > 0 ? 0.5 : 2) }, { duration: 250 });
      else if (c.zoom !== undefined) map.current?.animateCamera({ zoom: c.zoom + dir }, { duration: 250 });
    },
    frameStop: (i, who) => frameStop(i, who),
    fitAll: () => map.current?.fitToCoordinates(mapCoords, { edgePadding: padding, animated: true }),
    recenter: (lat, lng) => moveTo({ latitude: lat, longitude: lng }, 17, 500),
    // Follow mode keeps the blue dot centered at the zoom the walker chose; with a heading the map rotates to face where you face.
    follow: (lat, lng, heading, zoom) => moveTo({ latitude: lat, longitude: lng }, zoom, 400, heading),
  }));

  return (
    <MapView
      ref={map}
      style={[StyleSheet.absoluteFill, style]}
      initialRegion={initial}
      showsUserLocation={showsUser}
      mapType={mapType}
      onPanDrag={onUserPan}
      showsMyLocationButton={false}
      showsCompass
      showsPointsOfInterests={false}
      userInterfaceStyle={t.dark ? 'dark' : 'light'}
      mapPadding={{ top: 0, left: 0, right: 0, bottom: bottomInset }}
      onLayout={(e) => { const { width, height } = e.nativeEvent.layout; if (width && height) size.current = { ...size.current, width, height }; }}
      // A walk in progress opens framed on its stop by initialRegion (exact on both map kinds); otherwise show every stop.
      onMapReady={() => (startAt !== undefined && frameFor(startAt, null) ? undefined : map.current?.fitToCoordinates(mapCoords, { edgePadding: padding, animated: false }))}
    >
      {/* Her route as on her map, a dotted yellow line; the part walked fills in solid blue over it (Nick, 21 Nov 2026) */}
      <Polyline coordinates={routeCoords} strokeColor={ROUTE_DOTS} strokeWidth={5} lineDashPattern={[1, 9]} lineCap="round" />
      {/* The part already walked, solid and bright over the dashed route, so the circuit fills in as you go. */}
      {trail.length > 1 ? <Polyline coordinates={trail} strokeColor={TRAIL} strokeWidth={6} /> : null}
      {sidePaths(walk).filter((_p, k) => walk.stops.indexOf(walk.stops.filter((s) => s.side && onMap(s))[k]) <= lim).map((p, k) => <Polyline key={`side${k}`} coordinates={p} strokeColor={SIDE_TRIP} strokeWidth={3} lineDashPattern={[4, 6]} />)}
      {part.length > 1 ? <Polyline coordinates={part} strokeColor={TRAIL} strokeWidth={6} /> : null}
      {walk.stops.map((s, i) => {
        if (!onMap(s) || i > lim) return null;
        const isCur = i === current;
        const done = visited.includes(i);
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
  tail: { alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', marginTop: -1 },
});
