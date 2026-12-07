export type Pt = { x: number; y: number };
/** Distance along a polyline to the point nearest (x, y), and how far off the line that point is. */
export function alongLine(pts: Pt[], x: number, y: number): { d: number; s: number } {
  let best = { d: Infinity, s: 0 }, acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (L * L))), d = Math.hypot(a.x + t * dx - x, a.y + t * dy - y);
    if (d < best.d) best = { d, s: acc + t * L };
    acc += L;
  }
  return best;
}
/** The first `s` of a polyline's length, ending exactly at that point. */
export function lineUpTo(pts: Pt[], s: number): Pt[] {
  const out = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y);
    if (acc + L >= s) { const t = L ? (s - acc) / L : 0; out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }); return out; }
    out.push(b); acc += L;
  }
  return out;
}


/** Point and unit direction at distance `s` along a polyline (clamped to its ends). */
export function pointAt(pts: Pt[], s: number): { x: number; y: number; dx: number; dy: number } {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y);
    if (L > 0 && (acc + L >= s || i === pts.length - 1)) {
      const t = Math.max(0, Math.min(1, (s - acc) / L));
      return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y), dx: (b.x - a.x) / L, dy: (b.y - a.y) / L };
    }
    acc += L;
  }
  return { x: pts[0]?.x ?? 0, y: pts[0]?.y ?? 0, dx: 1, dy: 0 };
}

function length(pts: Pt[]): number {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return L;
}

/**
 * Small direction arrows along the route, so a walker can tell the way in from the way out where her line
 * crosses or doubles back on itself (Veneeta, 6 Dec 2026, Walk X stops 32, 33 and 50: "Can we have little arrows here?").
 * Like the chevrons on a route in Apple Maps or Komoot: each leg (stop to stop, in walking order) gets arrows
 * spread evenly along it, one at the middle of a short leg and about one per `spacing` on a long one, pointing the
 * way the walk goes. Legs shorter than `minLen` get none, so a cluster of close stops stays uncluttered.
 * `lines` must be in a flat x/y space where distances are true (meters, or screen points).
 */
export function routeArrows(lines: Pt[][], spacing: number, minLen: number): { x: number; y: number; dx: number; dy: number }[] {
  const out: { x: number; y: number; dx: number; dy: number }[] = [];
  for (const pts of lines) {
    if (pts.length < 2) continue;
    const L = length(pts);
    if (L < minLen) continue;
    const n = Math.max(1, Math.round(L / spacing));
    for (let i = 0; i < n; i++) out.push(pointAt(pts, ((i + 0.5) * L) / n));
  }
  return out;
}

/** A small open chevron (two short strokes) at an arrow's point, pointing along it: `size` is the arm length. */
export function chevron(a: { x: number; y: number; dx: number; dy: number }, size: number): Pt[] {
  const back = { x: -a.dx * size, y: -a.dy * size }, side = { x: -a.dy * size * 0.7, y: a.dx * size * 0.7 };
  const tip = { x: a.x + a.dx * size * 0.5, y: a.y + a.dy * size * 0.5 };
  return [{ x: tip.x + back.x + side.x, y: tip.y + back.y + side.y }, tip, { x: tip.x + back.x - side.x, y: tip.y + back.y - side.y }];
}
