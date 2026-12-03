/** Checks the pass rules in src/lib/passes.ts.  npx esbuild scripts/sim/passes_test.ts --bundle --platform=node --outfile=/tmp/pt.cjs && node /tmp/pt.cjs */
import { holdings, upgradesFor } from '../../src/lib/passes';
const D = 86400000, T0 = Date.UTC(2027, 0, 1);
const day = (n: number) => T0 + n * D;
let fails = 0;
const eq = (name: string, a: unknown, b: unknown) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) fails++; console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : `got ${JSON.stringify(a)} want ${JSON.stringify(b)}`); };
// Single walk: 7 days.
let h = holdings([{ productIdentifier: 'ww_walk_iv_7d', purchaseDate: day(0) }]);
eq('walk 7 days', h.walkUntil.IV, day(7));
eq('walk offers walk->7d upgrade', upgradesFor(h, day(1)), ['ww_up_walk_7d']);
// Two walks then the upgrade: the week counts from the first walk.
h = holdings([{ productIdentifier: 'ww_walk_iv_7d', purchaseDate: day(0) }, { productIdentifier: 'ww_walk_i_7d', purchaseDate: day(2) }, { productIdentifier: 'ww_up_walk_7d', purchaseDate: day(3) }]);
eq('walk upgrade from first walk', [h.allKind, h.allUntil], ['7d', day(7)]);
// 7-day pass then upgrade to 30 days on day 5: 30 days from day 0.
h = holdings([{ productIdentifier: 'ww_all_7d', purchaseDate: day(0) }, { productIdentifier: 'ww_up_7d_30d', purchaseDate: day(5) }]);
eq('7d -> 30d from start', [h.allKind, h.allUntil], ['30d', day(30)]);
eq('30d offers 1y', upgradesFor(h, day(6)), ['ww_up_30d_1y']);
// 30d then 1y.
h = holdings([{ productIdentifier: 'ww_all_30d', purchaseDate: day(0) }, { productIdentifier: 'ww_up_30d_1y', purchaseDate: day(20) }]);
eq('30d -> 1y from start', [h.allKind, h.allUntil], ['1y', day(365)]);
// Two week passes back to back stack.
h = holdings([{ productIdentifier: 'ww_all_7d', purchaseDate: day(0) }, { productIdentifier: 'ww_all_7d', purchaseDate: day(3) }]);
eq('second week stacks', h.allUntil, day(14));
// Expired pass then a new one starts fresh.
h = holdings([{ productIdentifier: 'ww_all_7d', purchaseDate: day(0) }, { productIdentifier: 'ww_all_7d', purchaseDate: day(40) }]);
eq('new week after expiry', h.allUntil, day(47));
eq('nothing to upgrade after expiry of all', upgradesFor(holdings([{ productIdentifier: 'ww_all_7d', purchaseDate: day(0) }]), day(8)), []);
// Upgrade bought after the pass expired counts from that day.
h = holdings([{ productIdentifier: 'ww_all_7d', purchaseDate: day(0) }, { productIdentifier: 'ww_up_7d_30d', purchaseDate: day(10) }]);
eq('late upgrade counts from purchase', h.allUntil, day(40));
// Same walk bought twice extends.
h = holdings([{ productIdentifier: 'ww_walk_iv_7d', purchaseDate: day(0) }, { productIdentifier: 'ww_walk_iv_7d', purchaseDate: day(5) }]);
eq('same walk again extends', h.walkUntil.IV, day(14));
// Refund: transaction gone, nothing open.
eq('refunded = gone', holdings([]).allUntil, 0);
if (fails) { console.log(fails, 'failed'); process.exit(1); } else console.log('all passed');
