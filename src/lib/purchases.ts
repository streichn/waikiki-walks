import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { REVENUECAT } from '../config';
import { useAccount } from '../store';
import { holdings, liveWalks } from './passes';

/**
 * Payments go through Apple In-App Purchase and Google Play Billing (required by both
 * stores for digital content). RevenueCat wraps both and validates receipts.
 *
 * Products (App Store Connect type "non-renewing subscription", each added to RevenueCat's current offering);
 * the list and prices live in PLANS in config.ts, and the rules for what they open in lib/passes.ts:
 *   ww_walk_i_7d ... ww_walk_xii_7d   one walk for 7 days ($3.99)
 *   ww_all_7d / ww_all_30d / ww_all_1y  every walk for 7 days, 30 days, a year ($9.99 / $19.99 / $29.99)
 * Three walks bought within a week open every walk for 7 days (no extra product; see passes.ts).
 * Refunds are Apple's (reportaproblem.apple.com); a refunded purchase drops out of the transactions and its access with it.
 */

let configured = false;

export function isConfigured() {
  return configured;
}

/** Reads every purchase into what is open now: the all-walks pass and single walks, with their end times. */
function apply(info: CustomerInfo) {
  const h = holdings(info.nonSubscriptionTransactions);
  useAccount.getState().setHoldings({ passExpiry: h.allUntil || undefined, passKind: h.allKind ?? undefined, walkUntil: h.walkUntil });
  return h;
}

const anythingOpen = (info: CustomerInfo) => {
  const h = holdings(info.nonSubscriptionTransactions);
  return h.allUntil > Date.now() || liveWalks(h, Date.now()).length > 0;
};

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
  return anythingOpen(customerInfo);
}

export async function restore(): Promise<boolean> {
  if (!configured) return false;
  const info = await Purchases.restorePurchases();
  apply(info);
  return anythingOpen(info);
}

/** App Store offer codes (a free week of a walk, a launch code): Apple's own redeem sheet. iOS only. */
export async function redeemCode() {
  if (configured && Platform.OS === 'ios') await Purchases.presentCodeRedemptionSheet();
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
