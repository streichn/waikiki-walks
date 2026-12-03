import { MS_PER_DAY, PLANS, passDays, walkOfProduct, type PassKind } from '../config';

/**
 * What a walker holds right now, worked out from their purchases (RevenueCat's non-subscription transactions).
 * Pure, so it can be tested without a phone: scripts/sim/passes_test.ts.
 *
 * - A single walk opens that walk for 7 days from the day it was bought.
 * - A pass opens every walk for 7, 30 or 365 days. A pass bought while another is still running starts when
 *   that one ends, so no paid days are lost.
 * - An upgrade turns the pass (or the single walks) the walker holds into the bigger pass, counted from the day
 *   the first of those was bought, so the total paid matches buying the bigger pass at the start.
 * - A refunded purchase disappears from the transactions, and so does what it opened.
 */
export type Txn = { productIdentifier: string; purchaseDate: string | number };
export type Holdings = {
  allUntil: number; // ms; 0 when no pass
  allKind: PassKind | null;
  allStart: number; // first day of the running pass (where an upgrade counts from)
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
      continue;
    }
    const pass = PLANS.passes.find((p) => p.productId === id);
    if (pass) {
      const running = h.allUntil > now;
      const start = running ? h.allUntil : now;
      if (!running) h.allStart = now;
      h.allUntil = start + pass.days * MS_PER_DAY;
      h.allKind = pass.kind;
      continue;
    }
    const up = PLANS.upgrades.find((u) => u.productId === id);
    if (up) {
      let from = 0;
      if (up.from === 'walk') {
        // The earliest single walk still running when the upgrade was bought.
        const live = Object.keys(h.walkUntil).filter((k) => h.walkUntil[k] > now).map((k) => walkStart[k] ?? now);
        from = live.length ? Math.min(...live) : now;
      } else {
        from = h.allUntil > now && h.allKind === up.from ? h.allStart : now;
      }
      h.allStart = from;
      h.allUntil = Math.max(h.allUntil, from + passDays(up.to as PassKind) * MS_PER_DAY);
      h.allKind = up.to as PassKind;
    }
  }
  return h;
}

/** The upgrades worth offering to someone holding `h` at time `now`. */
export function upgradesFor(h: Holdings, now: number): string[] {
  if (h.allUntil > now && h.allKind) return PLANS.upgrades.filter((u) => u.from === h.allKind).map((u) => u.productId);
  const liveWalks = Object.values(h.walkUntil).filter((u) => u > now).length;
  return liveWalks > 0 ? PLANS.upgrades.filter((u) => u.from === 'walk').map((u) => u.productId) : [];
}

/** Walks open right now. */
export const liveWalks = (h: Holdings, now: number) => Object.keys(h.walkUntil).filter((k) => h.walkUntil[k] > now);
