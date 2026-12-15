// Product decisions live here so they can change without touching screens.

/** The free taste: one walk, opened partway. Everything else needs the subscription. */
export const TRIAL = {
  walkId: 'IV', // Kalākaua Avenue, the walk most visitors are already standing on
  freeStops: 5, // stops 1 to 5 are free; the paywall appears when the walker reaches stop 6
};

/** Every walk shows its overview, map, and first stop title for free so people can browse. */
export const BROWSE_PREVIEW_STOPS = 1;

/**
 * Pricing (Nick, 1 Dec 2026), as Waikīkī tour apps sell (Shaka Guide, GuideAlong): buy once, keep for good.
 * (Superseded 3 Dec; see below.) One walk $3.99; all 12 walks $19.99.
 * No free trial: the free part of Walk IV is the trial.
 * These are display fallbacks only; real prices come from the App Store / Google Play.
 */
// Pricing (Nick, 3 Dec 2026, kept simple): walks are bought one at a time, and a third walk bought within a week
// opens every walk for 7 days. Passes are for anyone who wants them outright. Every purchase is one charge that
// never renews (Apple "non-renewing subscription" products), because visitors fly home and should never be billed
// again. 15 products: 12 walks and 3 passes; no upgrade products. A launch sale is a real, time-limited price change in App Store
// Connect, never a raised "was" price. Free one-week walks are App Store offer codes on the walk products.
const DAY = 24 * 60 * 60 * 1000;
export const PLANS = {
  walk: { productPrefix: 'ww_walk_', suffix: '_7d', days: 7, fallbackPrice: '$2.99' }, // ww_walk_i_7d ... ww_walk_xii_7d
  passes: [
    { productId: 'ww_all_7d', kind: '7d', days: 7, fallbackPrice: '$9.99' },
    { productId: 'ww_all_30d', kind: '30d', days: 30, fallbackPrice: '$19.99' },
    { productId: 'ww_all_1y', kind: '1y', days: 365, fallbackPrice: '$29.99' },
  ],
  // Three walks bought within 7 days open every walk for 7 days from the third.
  walksForAll: 3,
} as const;
export type PassKind = '7d' | '30d' | '1y';
export const passDays = (k: PassKind) => PLANS.passes.find((p) => p.kind === k)!.days;
export const MS_PER_DAY = DAY;

/** The product that opens one walk for 7 days. */
export const walkProductId = (walkId: string) => PLANS.walk.productPrefix + walkId.toLowerCase() + PLANS.walk.suffix;
/** The walk a single-walk product opens, or null. */
export const walkOfProduct = (productId: string) =>
  productId.startsWith(PLANS.walk.productPrefix) && productId.endsWith(PLANS.walk.suffix)
    ? productId.slice(PLANS.walk.productPrefix.length, -PLANS.walk.suffix.length).toUpperCase()
    : null;

/** RevenueCat: create these in the RevenueCat dashboard, then paste the public SDK keys into .env */
export const REVENUECAT = {
  entitlement: 'all_walks',
  iosKey: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '',
  androidKey: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '',
};

/** Supabase handles accounts (Apple, Google, email). Free tier is enough to start. */
/** The publishable key is meant to ship inside the app; Row Level Security protects the data. */
export const SUPABASE = {
  url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://qufuqzmrqkqsiqvfdgjr.supabase.co',
  anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'sb_publishable_eHDQdKkCaHG4Z_EqSkNltQ_1maaGREN',
};

export const GOOGLE = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
};

/** Optional server endpoint for camera identification ("What am I looking at?"). */
export const LENS_ENDPOINT = process.env.EXPO_PUBLIC_LENS_ENDPOINT ?? '';

/** The camera feature shows as "Coming soon" until its server endpoint is deployed. */
export const LENS_LIVE = Boolean(LENS_ENDPOINT);

export const DEFAULT_ARRIVAL_RADIUS_M = 35;

/**
 * TestFlight builds open every walk so Veneeta and Nick can test before purchases work (Nick, 1 Dec 2026).
 * Set only by the "testflight" build profile in eas.json; App Store builds use "production", which leaves it off.
 */
export const UNLOCK_ALL = process.env.EXPO_PUBLIC_UNLOCK_ALL === '1';

/** The welcome slides' version: bump it to show them once more to everyone who saw an older version. */
export const INTRO_VERSION = 4; // 4: walk screen tour page (14 Dec 2026)
