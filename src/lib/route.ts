import { onMap, walkPath } from '../data';
import type { Walk } from '../data/types';
import { distanceM, type LatLng } from './geo';

/**
 * Progress along her dotted line (2 Dec 2026). Several walks double back and pass near later stops early, so a
 * position alone cannot say which stop comes next. Each stop gets its place along the line (in walking order), and
 * the walker's progress only moves forward, looking a short way ahead of where they were. Jumping ahead past the
 * current stop is allowed only to a stop the walker has actually come to along the line.
 */
export type Route = { pts: LatLng[]; cum: number[]; stopAt: number[] };

export function buildRoute(walk: Walk): Route {
  const pts = walkPath(walk).map((c) => ({ lat: c.latitude, lng: c.longitude }));
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + distanceM(pts[k - 1], pts[k]));
  // Her line is cut into legs at each stop (carto_maps.py), so a stop's place is normally the length of the line up
  // to it. Where that point is not actually by the stop (a pin set back from the line), search forward from the
  // stop before for the first place the line comes about as close as it gets. A side trip or a stop her map doesn't
  // print takes the place of the stop before it.
  const len = (line: { latitude: number; longitude: number }[]) => line.reduce((acc, c, k) => (k ? acc + distanceM({ lat: line[k - 1].latitude, lng: line[k - 1].longitude }, { lat: c.latitude, lng: c.longitude }) : 0), 0);
  const pointAt = (a: number) => {
    let k = 1;
    while (k < cum.length - 1 && cum[k] < a) k++;
    const f = Math.max(0, Math.min(1, (a - cum[k - 1]) / (cum[k] - cum[k - 1] || 1)));
    return { lat: pts[k - 1].lat + (pts[k].lat - pts[k - 1].lat) * f, lng: pts[k - 1].lng + (pts[k].lng - pts[k - 1].lng) * f };
  };
  const stopAt: number[] = [];
  let prev = 0;
  walk.stops.forEach((s, i) => {
    if (!onMap(s) || s.side || !pts.length) return void stopAt.push(prev);
    const target = s.line ?? s;
    const body = walkPath(walk, i).slice(0, -1);
    let at = len(body);
    if (distanceM(pointAt(at), target) > 30) {
      let best = Infinity;
      for (let k = 0; k < pts.length; k++) if (cum[k] >= prev - 50) best = Math.min(best, distanceM(pts[k], target));
      const tol = Math.max(s.radius ?? 35, best + 20);
      for (let k = 0; k < pts.length; k++) {
        if (cum[k] < prev - 50 || distanceM(pts[k], target) > tol) continue;
        let j = k;
        while (j + 1 < pts.length && distanceM(pts[j + 1], target) < distanceM(pts[j], target)) j++;
        at = cum[j];
        break;
      }
    }
    stopAt.push(at);
    if (!s.look) prev = at;
  });
  return { pts, cum, stopAt };
}

/** The walker's new progress in meters along the line: forward only, within `ahead` meters, and only when near it. */
export function advance(route: Route, progress: number, pos: LatLng, ahead = 1500, near = 45): number {
  const { pts, cum } = route;
  // Where her line crosses itself the walker is near two places on it: take the earliest that is about as close.
  const cand: { at: number; d: number }[] = [];
  for (let k = 1; k < pts.length; k++) {
    if (cum[k] < progress - 60) continue;
    if (cum[k - 1] > progress + ahead) break;
    const a = pts[k - 1], b = pts[k];
    const len = cum[k] - cum[k - 1] || 1;
    // Project onto the segment in a local flat frame.
    const kx = 111320 * Math.cos((a.lat * Math.PI) / 180), ky = 110574;
    const bx = (b.lng - a.lng) * kx, by = (b.lat - a.lat) * ky, px = (pos.lng - a.lng) * kx, py = (pos.lat - a.lat) * ky;
    const f = Math.max(0, Math.min(1, (px * bx + py * by) / (bx * bx + by * by || 1)));
    const d = Math.hypot(px - f * bx, py - f * by);
    if (d <= near) cand.push({ at: cum[k - 1] + f * len, d });
  }
  if (!cand.length) return progress;
  const best = Math.min(...cand.map((c) => c.d));
  const at = Math.min(...cand.filter((c) => c.d <= best + 15).map((c) => c.at));
  return Math.max(progress, at);
}
