/**
 * Simulated walks with noisy GPS, to check the walk logic end to end without going to Waikīkī.
 * Bundle and run:  npx esbuild scripts/sim/walk_sim.ts --bundle --platform=node --loader:.jpg=empty --loader:.png=empty --loader:.webp=empty --outfile=/tmp/walk_sim.cjs && node /tmp/walk_sim.cjs [seed]
 *
 * For each walk: (1) getting to the start from about 1.5 km away, as the walk page measures it;
 * (2) walking her dotted line from stop 1 to the end with the walk screen's smoothing and arrival rules,
 * tapping Next at look-at stops as a walker would; (3) where the walker's dot lands on the book map pages.
 * Mirrors src/app/walk/[id]/go.tsx and index.tsx; update both if those rules change.
 */
import { walks, walkPath, onMap } from '../../src/data';
import type { Walk } from '../../src/data/types';
import { distanceM, makeSmoother } from '../../src/lib/geo';
import { bookXY, bookLabel, pageFor } from '../../src/lib/bookmap';
import { advance, buildRoute } from '../../src/lib/route';

let seed = Number(process.argv[2] ?? 7);
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
const M_LAT = 110574, M_LNG = 111320 * Math.cos((21.28 * Math.PI) / 180);

type P = { lat: number; lng: number };
/** A phone reading: usually 5 to 12 m off, now and then a bad one 40 to 90 m off between buildings. */
function reading(p: P): P & { acc: number } {
  const bad = rand() < 0.06;
  const sd = bad ? 40 + rand() * 50 : 5 + rand() * 7;
  return { lat: p.lat + (gauss() * sd) / M_LAT, lng: p.lng + (gauss() * sd) / M_LNG, acc: bad ? sd * (0.6 + rand()) : sd * 1.2 };
}
/** Points every `step` meters along a polyline. */
function resample(line: P[], step: number): P[] {
  const out: P[] = [line[0]];
  for (let k = 1; k < line.length; k++) {
    const a = line[k - 1], b = line[k];
    const d = distanceM(a, b);
    for (let s = step; s < d; s += step) out.push({ lat: a.lat + ((b.lat - a.lat) * s) / d, lng: a.lng + ((b.lng - a.lng) * s) / d });
    out.push(b);
  }
  return out;
}

const AT_START = 200; // index.tsx
const ARRIVAL_RADIUS = 35; // store default
const SPEED = 1.3, DT = 2; // m/s, seconds between readings (tracking.ts timeInterval)

function approach(walk: Walk) {
  const s1 = walk.stops[0];
  const from = { lat: s1.lat + 1100 / M_LAT, lng: s1.lng + 1000 / M_LNG };
  const path = resample([from, s1], SPEED * DT);
  let falseAt = 0, firstAt = -1;
  path.forEach((p, k) => {
    const r = reading(p);
    const shown = distanceM(r, s1);
    const truth = distanceM(p, s1);
    if (shown <= AT_START) { if (firstAt < 0) firstAt = truth; if (truth > 300) falseAt++; }
  });
  return { startKm: (distanceM(from, s1) / 1000).toFixed(2), atStartWhenTrueM: Math.round(firstAt), falseAtStart: falseAt };
}

function walkThrough(walk: Walk) {
  const line = walkPath(walk).map((c) => ({ lat: c.latitude, lng: c.longitude }));
  const path = resample(line, SPEED * DT);
  const smooth = makeSmoother();
  const route = buildRoute(walk);
  let prog = 0;
  let dwell = { k: -1, n: 0 };
  const visited = new Set<number>();
  const order: number[] = [];
  let current = 0, t = 0;
  const early: string[] = [], tapped: number[] = [];
  let onPage = 0, offPage = 0;
  const arrive = (i: number, truth: number) => {
    visited.add(i); order.push(i); current = i; prog = Math.max(prog, route.stopAt[i]);
    if (process.env.TRACE === walk.id) console.log('arrive', walk.stops[i].n, 'true', Math.round(truth));
    const s = walk.stops[i];
    const near = truth;
    if (near > (s.radius ?? ARRIVAL_RADIUS) + 25) early.push(`${s.n}@${Math.round(near)}m`);
  };
  for (const p of path) {
    t += DT * 1000;
    const r = reading(p);
    const q = smooth(r.lat, r.lng, r.acc, t);
    // Book map: is the dot on the page that shows the stop being walked to?
    const pg = pageFor(walk.id, walk.stops[current]?.n);
    if (walk.bookMap) { const xy = bookXY(walk.id, p.lat, p.lng, pg); if (xy && xy.x >= 0 && xy.x <= 1 && xy.y >= 0 && xy.y <= 1) onPage++; else offPage++; }
    // A walker taps Next at a look-at stop or one her map doesn't print, once they reach it on her line.
    const cur = walk.stops[current];
    if (cur && (cur.look || !onMap(cur)) && !visited.has(current)) {
      const target = cur.line ?? cur;
      // ...or once they have plainly gone past it along her line.
      if (distanceM(p, target) < 30 || !onMap(cur) || prog > route.stopAt[current] + 60) { visited.add(current); order.push(current); tapped.push(cur.n); prog = Math.max(prog, route.stopAt[current] - 300); if (process.env.TRACE === walk.id) console.log('tap Next at', cur.n); current = Math.min(current + 1, walk.stops.length - 1); }
    } else if (visited.has(current) && current + 1 < walk.stops.length) {
      // Next stop after arriving (the walker taps Next stop, as on the walk screen).
      current++;
    }
    if (!q) continue;
    const pos = { lat: q.lat, lng: q.lng };
    prog = advance(route, prog, pos);
    if (process.env.TRACE === walk.id && process.env.DBG) console.log('tick cur', walk.stops[current]?.n, 'prog', Math.round(prog), 'd2cur', Math.round(distanceM(pos, walk.stops[current].line ?? walk.stops[current])), 'd2next', Math.round(distanceM(pos, walk.stops[current+1]?.line ?? walk.stops[current+1] ?? pos)), 'acc', Math.round(q.acc));
    const slack = Math.min(q.acc, 30) * 0.5;
    let hit = false;
    for (let i = current; i < Math.min(walk.stops.length, current + 4); i++) {
      const radius = (walk.stops[i].radius ?? ARRIVAL_RADIUS) + slack;
      if (prog < route.stopAt[i] - radius - (i > current ? 30 : 300)) continue;
      if (visited.has(i)) continue;
      const at = walk.stops[i];
      if (at.look) break;
      if (!onMap(at)) continue;
      if (Math.min(distanceM(pos, at), at.line ? distanceM(pos, at.line) : Infinity) <= radius) {
        let k = current;
        for (; k < i; k++) {
          const e = walk.stops[k];
          if (visited.has(k) || e.look || !onMap(e)) continue;
          if (Math.min(distanceM(pos, e), e.line ? distanceM(pos, e.line) : Infinity) <= (e.radius ?? ARRIVAL_RADIUS) + slack + 40) break;
        }
        // Two readings in a row inside the same circle (go.tsx).
        dwell = dwell.k === k ? { k, n: dwell.n + 1 } : { k, n: 1 };
        if (dwell.n >= 2) { const ek = walk.stops[k]; arrive(k, Math.min(distanceM(p, ek), ek.line ? distanceM(p, ek.line) : Infinity)); dwell = { k: -1, n: 0 }; }
        hit = true;
        break;
      }
    }
    if (!hit) dwell = { k: -1, n: 0 };
  }
  const main = walk.stops.map((s, i) => (!s.side ? i : -1)).filter((i) => i >= 0);
  const missed = main.filter((i) => !visited.has(i)).map((i) => walk.stops[i].n);
  const outOfOrder = order.some((v, k) => k > 0 && v < order[k - 1]);
  const labelsMissing = walk.bookMap ? walk.stops.filter((s) => onMap(s) && !s.side && !bookLabel(walk.id, s.n, pageFor(walk.id, s.n))).map((s) => s.n) : [];
  return {
    km: (path.length * SPEED * DT / 1000).toFixed(2), stops: walk.stops.length, missed, outOfOrder, early, tappedNext: tapped,
    bookDotOnPage: walk.bookMap ? `${Math.round((100 * onPage) / Math.max(1, onPage + offPage))}%` : 'no book map', labelsMissing,
  };
}

for (const w of walks) {
  const a = approach(w);
  const b = walkThrough(w);
  console.log(`Walk ${w.id}: start ${a.startKm} km away -> "at the start" first shown ${a.atStartWhenTrueM} m out, false starts ${a.falseAtStart} | ${b.km} km, ${b.stops} stops, missed ${JSON.stringify(b.missed)}, early ${JSON.stringify(b.early)}, out of order ${b.outOfOrder}, Next tapped at ${JSON.stringify(b.tappedNext)} | book dot on page ${b.bookDotOnPage}, pins missing ${JSON.stringify(b.labelsMissing)}`);
}
