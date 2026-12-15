import { useNetworkState } from 'expo-network';

/**
 * Online or not, for the few things that need the internet: street map tiles, cloud sync,
 * and the photo step of "What am I looking at?". Everything else ships inside the app.
 * Unknown counts as online, so we never warn by mistake while the state is loading.
 * Docs: https://docs.expo.dev/versions/v58.0.0/sdk/network/
 */
export function useOnline(): boolean {
  const s = useNetworkState();
  if (s.isConnected === false) return false;
  if (s.isInternetReachable === false) return false;
  return true;
}

/** Shown when something that needs the internet cannot be done offline (Nick, 15 Dec 2026). */
export const OFFLINE_TITLE = 'No connection';
export const OFFLINE_TEXT = 'Please try again when your connection has been reestablished.';
