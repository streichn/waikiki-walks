import { MS_PER_DAY, PLANS, walkOfProduct, type PassKind } from '../config';

/**
 * What a walker holds right now, worked out from their purchases (RevenueCat's non-subscription transactions).
 * Pure, so it can be tested without a phone: scripts/sim/passes_test.ts.
 *
 * - A single walk opens that walk for 7 days from the day it was bought (bought again, it runs 7 more days).
 * - A third walk bought while two others are still open opens every walk for 7 days from that purchase.
 * - A pass opens every walk for 7, 30 or 365 days. A pass bought while another is still running starts when
 *   that one ends, so no paid days are lost.
 * - A refunded purchase disappears from the transactions, and so does what it opened.
 */
export type Txn = { productIdentifier: string; purchaseDate: string | number };
export type Holdings = {
  allUntil: number; // ms; 0 when no pass
  allKind: PassKind | null;
  allStart: number; // first day of the running pass
  walkUntil: Record<string, number>; // walk id -> ms
};

const at = (d: string | number) => (typeof d === 'number' ? d : Date.parse(d));

export function holdings(txns: Txn[]): Holdings {
  const h: Holdings = { allUntil: 0, allKind: null, allStart: 0, walkUntil: {} };
  const walkStart: Record<string, number> = {};
  for (const t of [...txns].sort((a, b) => at(a.purchaseDate) - at(b.purchaseDate))) {
    const now = at(t.purchaseDate);
    const id = t.productIdentifier;
    const w = walkOfProduct(id);
    if (w) {
      const start = Math.max(now, h.walkUntil[w] ?? 0);
      if (!(h.walkUntil[w] > now)) walkStart[w] = now;
      h.walkUntil[w] = start + PLANS.walk.days * MS_PER_DAY;
      // The third open walk opens them all for the week.
      if (Object.values(h.walkUntil).filter((u) => u > now).length >= PLANS.walksForAll) {
        const end = now + PLANS.walk.days * MS_PER_DAY;
        if (end > h.allUntil) {
          if (!(h.allUntil > now)) { h.allStart = now; h.allKind = '7d'; }
          h.allUntil = end;
        }
      }
      continue;
    }
    const pass = PLANS.passes.find((p) => p.productId === id);
    if (pass) {
      const running = h.allUntil > now;
      const start = running ? h.allUntil : now;
      if (!running) h.allStart = now;
      h.allUntil = start + pass.days * MS_PER_DAY;
      h.allKind = pass.kind;
    }
  }
  return h;
}

/** Open walks bought one at a time, toward the three that open every walk. */
export const walksTowardAll = (h: Holdings, now: number) => (h.allUntil > now ? 0 : liveWalks(h, now).length);

/** Walks open right now. */
export const liveWalks = (h: Holdings, now: number) => Object.keys(h.walkUntil).filter((k) => h.walkUntil[k] > now);
