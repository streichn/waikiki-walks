import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { PLANS, REVENUECAT, walkOfProduct } from '../config';
import { useAccount } from '../store';

/**
 * Payments go through Apple In-App Purchase and Google Play Billing (required by both
 * stores for digital content). RevenueCat wraps both and validates receipts.
 *
 * Products (create in App Store Connect / Play Console, then add to RevenueCat's current offering), all non-consumable:
 *   ww_walk_i ... ww_walk_xii  one walk, kept for good ($3.99).
 *   ww_all_walks               all twelve walks, kept for good ($19.99).
 */

let configured = false;

export function isConfigured() {
  return configured;
}

/** True when the walker bought all twelve walks. */
export function ownsAll(info: CustomerInfo): boolean {
  return info.nonSubscriptionTransactions.some((t) => t.productIdentifier === PLANS.allWalks.productId);
}

/** Walks bought one at a time. */
export function ownedWalks(info: CustomerInfo): string[] {
  return [...new Set(info.nonSubscriptionTransactions.map((t) => walkOfProduct(t.productIdentifier)).filter((x): x is string => !!x))];
}

function apply(info: CustomerInfo) {
  useAccount.getState().setOwnedWalks(ownedWalks(info));
  useAccount.getState().setPro(ownsAll(info));
  useAccount.getState().setPassExpiry(undefined);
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
  return walk ? ownedWalks(customerInfo).includes(walk) : ownsAll(customerInfo);
}

export async function restore(): Promise<boolean> {
  if (!configured) return false;
  const info = await Purchases.restorePurchases();
  apply(info);
  return ownsAll(info) || ownedWalks(info).length > 0;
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
