import { type ComponentRef, type RefObject, useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { T } from './ui';
import { useTheme } from '../theme';

// First-walk coach marks (Nick and Veneeta, 15 Dec 2026): a few bubbles over the real walk screen, shown once
// in welcome mode. Replaces the welcome page about the walk screen. The ring is measured from the real controls,
// so it follows her text size. Wording follows Help.
export type CoachStep = { ref: RefObject<ComponentRef<typeof View> | null>; title: string; body: string };
type Box = { x: number; y: number; w: number; h: number };

export function WalkCoach({ steps, onDone }: { steps: CoachStep[]; onDone: () => void }) {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const [k, setK] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const step = steps[k];

  useEffect(() => {
    let live = true;
    const measure = () =>
      step?.ref.current?.measureInWindow((x, y, w, h) => {
        if (!live) return;
        if (w > 0 && h > 0) setBox({ x, y, w, h });
        else if (k + 1 < steps.length) setK(k + 1); // control not on screen: skip it
        else onDone();
      });
    setBox(null);
    const id = setTimeout(measure, 60);
    return () => { live = false; clearTimeout(id); };
  }, [k, step, steps.length, onDone]);

  if (!step) return null;
  const last = k + 1 >= steps.length;
  const pad = 6;
  const hole = box && { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), w: Math.min(width, box.w + pad * 2), h: box.h + pad * 2 };
  const below = hole ? hole.y + hole.h / 2 < height / 2 : true; // bubble goes on the side of the screen away from the control
  const dim = { backgroundColor: 'rgba(0,0,0,0.62)' };

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 50 }]} pointerEvents="box-none">
      {hole ? (
        <>
          <View style={[styles.abs, dim, { left: 0, right: 0, top: 0, height: hole.y }]} />
          <View style={[styles.abs, dim, { left: 0, right: 0, top: hole.y + hole.h, bottom: 0 }]} />
          <View style={[styles.abs, dim, { left: 0, width: hole.x, top: hole.y, height: hole.h }]} />
          <View style={[styles.abs, dim, { left: hole.x + hole.w, right: 0, top: hole.y, height: hole.h }]} />
          <View pointerEvents="none" style={[styles.abs, { left: hole.x, top: hole.y, width: hole.w, height: hole.h, borderRadius: 18, borderWidth: 3, borderColor: t.accent }]} />
        </>
      ) : (
        <View style={[StyleSheet.absoluteFill, dim]} />
      )}
      {/* Taps outside the bubble do nothing, so the walker cannot trigger a control by mistake while reading */}
      <View style={[styles.abs, { left: 0, right: 0, top: 0, bottom: 0 }]} />
      <View
        style={[styles.bubble, { backgroundColor: t.card, borderColor: t.border }, below ? { bottom: 24 } : { top: 70 }]}
        accessible
        accessibilityViewIsModal
        accessibilityLabel={`Tip ${k + 1} of ${steps.length}: ${step.title}. ${step.body}`}
      >
        <T style={{ fontFamily: t.font.bodyBold, fontSize: 18, lineHeight: 24 }} maxScale={1.5}>{step.title}</T>
        <T variant="small" style={{ color: t.text, fontSize: 16, lineHeight: 22 }} maxScale={1.5}>{step.body}</T>
        <View style={styles.row}>
          <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="Skip the tips" hitSlop={8} style={styles.skip}>
            <T style={{ color: t.textMuted, fontFamily: t.font.bodySemi, fontSize: 15 }} maxScale={1.5}>Skip</T>
          </Pressable>
          <T variant="small" style={{ flex: 1, textAlign: 'center' }}>{k + 1} of {steps.length}</T>
          <Pressable onPress={() => (last ? onDone() : setK(k + 1))} accessibilityRole="button" style={[styles.next, { backgroundColor: t.primary }]}>
            <T style={{ color: t.primaryText, fontFamily: t.font.bodyBold, fontSize: 16 }} maxScale={1.5} fit numberOfLines={1}>{last ? 'Got it' : 'Next tip'}</T>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  bubble: { position: 'absolute', left: 14, right: 14, padding: 16, borderRadius: 18, borderWidth: 1, gap: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  skip: { minHeight: 44, minWidth: 56, justifyContent: 'center' },
  next: { minHeight: 44, minWidth: 104, paddingHorizontal: 16, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
