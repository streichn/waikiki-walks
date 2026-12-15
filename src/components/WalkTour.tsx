import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';
import { T } from './ui';
import { useTheme } from '../theme';

// A tap-through tour of the walk screen for the welcome (Nick and Veneeta, 14 Dec 2026).
// The walk screen is drawn with the app's own icons and shapes, not a screenshot, so it matches her phone.
// Each tap rings one control and says what it does. Wording follows Help.
export type TourTarget = 'back' | 'end' | 'switch' | 'drag' | 'arrows' | 'speaker' | 'arrival' | 'here';
export const TOUR_STEPS: { target: TourTarget; title: string; body: string }[] = [
  { target: 'back', title: 'Back arrow', body: 'Goes back to the walks. Your walk keeps going, and a bar at the bottom of the screen brings you back to it.' },
  { target: 'end', title: 'End walk', body: 'The X ends the walk. Your place is saved, so you can pick it up another day.' },
  { target: 'switch', title: 'Map, Split, Text', body: 'Choose how much of the screen shows the map and how much shows the stop’s story and photos.' },
  { target: 'drag', title: 'Slide the panel', body: 'You can also drag the panel up or down with your finger. The story scrolls up and down inside it.' },
  { target: 'arrows', title: 'Previous and next stop', body: 'The arrows on either side move to the stop before or after, any time you like.' },
  { target: 'speaker', title: 'Read aloud', body: 'Tap the speaker to hear the stop read. Tap again to pause or go on. You can also tap a paragraph to start reading from there.' },
  { target: 'arrival', title: 'When you reach a stop', body: 'Tap to switch. Hand: nothing happens until you tap I’m here. Pin: the stop opens when you arrive. Pin with speaker: you also hear it read.' },
  { target: 'here', title: 'I’m here', body: 'If your phone has not noticed you arrived, tap I’m here. Once you are there it becomes Next stop.' },
];

export function WalkTour({ step, onStep }: { step: number; onStep: (k: number) => void }) {
  const t = useTheme();
  const at = TOUR_STEPS[step]?.target;
  const advance = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onStep(step + 1 < TOUR_STEPS.length ? step + 1 : 0);
  };
  // The control being explained gets a gold ring; everything else fades back.
  const Spot = ({ id, children, style }: { id: TourTarget; children: ReactNode; style?: object }) => (
    <View style={[style, { opacity: at === id ? 1 : 0.35 }, at === id && { borderRadius: 999, borderWidth: 3, borderColor: t.accent, margin: -3 }]}>{children}</View>
  );
  const s = TOUR_STEPS[step];
  return (
    <View style={{ gap: 12 }}>
      <Pressable
        onPress={advance}
        accessibilityRole="button"
        accessibilityLabel={`Walk screen tour, tip ${step + 1} of ${TOUR_STEPS.length}: ${s.title}. ${s.body}`}
        accessibilityHint="Shows the next tip"
        style={[styles.phone, { borderColor: t.border, backgroundColor: t.bg }]}
      >
        {/* Map with the book's dotted line */}
        <View style={[styles.map, { backgroundColor: t.dark ? '#1E3B3F' : '#D9ECE8' }]}>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <View key={k} style={[styles.dotLine, { left: 40 + k * 22, top: 70 - k * 6, backgroundColor: '#E8B931' }]} />
          ))}
          <View style={[styles.pin, { left: 32, top: 64, backgroundColor: t.primary }]} />
          <View style={[styles.pin, { left: 178, top: 28, backgroundColor: '#D64545' }]} />
          {/* Header */}
          <View style={styles.header}>
            <Spot id="back" style={[styles.round, { backgroundColor: t.card }]}><Ionicons name="chevron-back" size={16} color={t.text} /></Spot>
            <View style={[styles.pill, { backgroundColor: t.card, opacity: 0.35 }]}>
              <T style={{ fontSize: 8, fontFamily: t.font.bodyBold, color: t.textMuted }} maxScale={1}>WALK IV · 2/20</T>
              <T style={{ fontSize: 10, fontFamily: t.font.display }} numberOfLines={1} maxScale={1}>Kalākaua Avenue</T>
            </View>
            <Spot id="end" style={[styles.round, { backgroundColor: t.card }]}><Ionicons name="close" size={16} color={t.text} /></Spot>
          </View>
        </View>
        {/* Stop panel */}
        <View style={[styles.sheet, { backgroundColor: t.bg }]}>
          <Spot id="drag" style={{ alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 4 }}>
            <View style={[styles.handle, { backgroundColor: t.textMuted }]} />
          </Spot>
          <Spot id="switch" style={[styles.switch, { backgroundColor: t.cardAlt, borderRadius: 9 }]}>
            {([['map', 'Map'], ['albums', 'Split'], ['reader', 'Text']] as const).map(([icon, label], k) => (
              <View key={label} style={[styles.switchBtn, k === 1 && { backgroundColor: t.card }]}>
                <Ionicons name={icon} size={9} color={k === 1 ? t.primary : t.textMuted} />
                <T style={{ fontSize: 9, fontFamily: t.font.bodyBold, color: k === 1 ? t.primary : t.textMuted }} maxScale={1}>{label}</T>
              </View>
            ))}
          </Spot>
          <View style={[styles.nav, { backgroundColor: t.card, borderColor: t.border }]}>
            <Spot id="arrows" style={[styles.small, { backgroundColor: t.cardAlt }]}><Ionicons name="chevron-back" size={13} color={t.primary} /></Spot>
            <Spot id="speaker" style={[styles.small, { backgroundColor: t.cardAlt }]}><Ionicons name="volume-high" size={12} color={t.accent} /></Spot>
            <View style={{ flex: 1, opacity: 0.35 }}>
              <T style={{ fontSize: 10, fontFamily: t.font.bodyBold }} numberOfLines={1} maxScale={1}>2 · Moana Hotel</T>
              <T style={{ fontSize: 8, color: t.textMuted }} numberOfLines={1} maxScale={1}>120 m · 2 min</T>
            </View>
            <Spot id="arrows" style={[styles.small, { backgroundColor: t.cardAlt }]}><Ionicons name="chevron-forward" size={13} color={t.primary} /></Spot>
          </View>
          <View style={[styles.text, { opacity: 0.35 }]}>
            {[1, 0.92, 0.97, 0.6].map((w, k) => <View key={k} style={[styles.line, { width: `${w * 100}%`, backgroundColor: t.border }]} />)}
          </View>
          <View style={[styles.controls, { borderTopColor: t.border }]}>
            <Spot id="arrival" style={[styles.arrival, { borderColor: t.primary, backgroundColor: t.card }]}><Ionicons name="location" size={15} color={t.primary} /></Spot>
            <Spot id="here" style={[styles.here, { backgroundColor: t.primary, borderRadius: 14 }]}>
              <Ionicons name="flag" size={11} color="#fff" />
              <T style={{ color: '#fff', fontSize: 11, fontFamily: t.font.bodyBold }} maxScale={1}>I'm here</T>
            </Spot>
          </View>
        </View>
      </Pressable>
      <View style={{ gap: 4 }}>
        <T style={{ fontFamily: t.font.bodyBold, fontSize: 17, color: t.text }}>{step + 1}. {s.title}</T>
        <T style={{ color: t.textMuted, fontSize: 16, lineHeight: 23 }}>{s.body}</T>
        <T variant="small">Tap the picture for the next tip ({step + 1} of {TOUR_STEPS.length}).</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { alignSelf: 'center', width: 230, height: 300, borderRadius: 26, borderWidth: 4, overflow: 'hidden' },
  map: { height: 120 },
  dotLine: { position: 'absolute', width: 5, height: 5, borderRadius: 3 },
  pin: { position: 'absolute', width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#fff' },
  header: { position: 'absolute', top: 8, left: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  round: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pill: { flex: 1, alignItems: 'center', borderRadius: 12, paddingVertical: 3, paddingHorizontal: 6 },
  sheet: { flex: 1, marginTop: -12, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 6 },
  handle: { width: 28, height: 4, borderRadius: 2 },
  switch: { flexDirection: 'row', gap: 2, marginHorizontal: 10, marginBottom: 6, padding: 2 },
  switchBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 2, borderRadius: 7 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 5, marginHorizontal: 8, padding: 5, borderRadius: 11, borderWidth: StyleSheet.hairlineWidth },
  small: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, paddingHorizontal: 12, paddingTop: 8, gap: 5 },
  line: { height: 5, borderRadius: 3 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingTop: 6, borderTopWidth: StyleSheet.hairlineWidth },
  arrival: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  here: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 30 },
});
