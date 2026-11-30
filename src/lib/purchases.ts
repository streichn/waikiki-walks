import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { PLANS, REVENUECAT, walkOfProduct } from '../config';
import { useAccount } from '../store';

/**
 * Payments go through Apple In-App Purchase and Google Play Billing (required by both
 * stores for digital content). RevenueCat wraps both and validates receipts.
 *
 * Products (create in App Store Connect / Play Console, then add to RevenueCat's current offering):
 *   ww_walk_i ... ww_walk_xii  non-consumable, one walk, kept for good.
 *   ww_week_pass               non-renewing subscription, all walks for 7 days.
 *   ww_year_pass               non-renewing subscription, all walks for 1 year.
 * Apple sends no expiry date for non-renewing purchases, so pass ends are computed here.
 */

let configured = false;

export function isConfigured() {
  return configured;
}

const DAY_MS = 86400000;
const PASS_DAYS: Record<string, number> = { [PLANS.weekPass.productId]: PLANS.weekPass.days, [PLANS.yearPass.productId]: PLANS.yearPass.days };

/**
 * When a run of passes ends. Passes stack: a pass bought while another is still active
 * starts when the active one ends, so a walker never loses days they paid for.
 */
export function passEnd(purchases: { t: number; days: number }[]): number | null {
  if (!purchases.length) return null;
  let end = 0;
  for (const p of [...purchases].sort((a, b) => a.t - b.t)) end = Math.max(end, p.t) + p.days * DAY_MS;
  return end;
}

/** When the walker's pass runs out, or null if they never bought one. */
export function passExpiry(info: CustomerInfo): Date | null {
  const list = info.nonSubscriptionTransactions
    .filter((t) => PASS_DAYS[t.productIdentifier])
    .map((t) => ({ t: Date.parse(t.purchaseDate), days: PASS_DAYS[t.productIdentifier] }))
    .filter((x) => Number.isFinite(x.t));
  const end = passEnd(list);
  return end === null ? null : new Date(end);
}

/** Walks bought one at a time. */
export function ownedWalks(info: CustomerInfo): string[] {
  return [...new Set(info.nonSubscriptionTransactions.map((t) => walkOfProduct(t.productIdentifier)).filter((x): x is string => !!x))];
}

/** "Wed, Nov 25, 3:40 PM" in the walker's own locale. */
export function formatPassEnd(ms: number): string {
  return new Date(ms).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function passActive(info: CustomerInfo) {
  const exp = passExpiry(info);
  return Boolean(exp && exp.getTime() > Date.now());
}

function apply(info: CustomerInfo) {
  const exp = passExpiry(info);
  useAccount.getState().setOwnedWalks(ownedWalks(info));
  useAccount.getState().setPro(passActive(info));
  useAccount.getState().setPassExpiry(exp && exp.getTime() > Date.now() ? exp.getTime() : undefined);
}

export async function initPurchases(appUserId?: string) {
  const apiKey = Platform.OS === 'ios' ? REVENUECAT.iosKey : REVENUECAT.androidKey;
  if (!apiKey || configured) return;
  Purchases.configure({ apiKey, appUserID: appUserId });
  configured = true;
  Purchases.addCustomerInfoUpdateListener(apply);
  try {
    apply(await Purchases.getCustomerInfo());
  } catch {}
}

export async function loadPackages(): Promise<PurchasesPackage[]> {
  if (!configured) return [];
  const offerings = await Purchases.getOfferings();
  return offerings.current?.availablePackages ?? [];
}

export async function buy(pkg: PurchasesPackage): Promise<boolean> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  apply(customerInfo);
  const walk = walkOfProduct(pkg.product.identifier);
  return walk ? ownedWalks(customerInfo).includes(walk) : passActive(customerInfo);
}

export async function restore(): Promise<boolean> {
  if (!configured) return false;
  const info = await Purchases.restorePurchases();
  apply(info);
  return passActive(info) || ownedWalks(info).length > 0;
}

export async function linkUser(userId: string) {
  if (configured) await Purchases.logIn(userId).catch(() => undefined);
}

export async function unlinkUser() {
  if (configured) await Purchases.logOut().catch(() => undefined);
}

export async function manageSubscriptionUrl(): Promise<string | null> {
  if (!configured) return null;
  const info = await Purchases.getCustomerInfo();
  return info.managementURL ?? null;
}
