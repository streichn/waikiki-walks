import { useEffect, useState } from 'react';
import { BROWSE_PREVIEW_STOPS, TRIAL, UNLOCK_ALL } from '../config';
import { useAccount } from '../store';

/** An all-walks pass is running right now (passes end by the clock, so this is read fresh each time). */
export function passOpen(): boolean {
  return UNLOCK_ALL || (useAccount.getState().passExpiry ?? 0) > Date.now();
}

/** Returns true when the walker may open this stop. Index is 0-based. */
export function canOpenStop(walkId: string, index: number, isPro: boolean): boolean {
  if (UNLOCK_ALL || isPro || passOpen() || ownsWalk(walkId)) return true;
  if (walkId === TRIAL.walkId) return index < TRIAL.freeStops;
  return index < BROWSE_PREVIEW_STOPS;
}

/** Whether the walker can start the guided (GPS) mode for a walk. */
export function canStartWalk(walkId: string, isPro: boolean): boolean {
  return UNLOCK_ALL || isPro || passOpen() || ownsWalk(walkId) || walkId === TRIAL.walkId;
}

/** A single walk bought for 7 days, still running. */
export function ownsWalk(walkId: string): boolean {
  return (useAccount.getState().walkUntil?.[walkId] ?? 0) > Date.now();
}

/**
 * True while an all-walks pass runs. Re-renders when purchases change and once a minute, so a pass or a
 * single walk that runs out closes without restarting the app.
 */
export function useIsPro() {
  useAccount((s) => JSON.stringify(s.walkUntil ?? {}));
  const expiry = useAccount((s) => s.passExpiry ?? 0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  return UNLOCK_ALL || expiry > now;
}
