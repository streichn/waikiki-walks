import { BROWSE_PREVIEW_STOPS, TRIAL, UNLOCK_ALL } from '../config';
import { useAccount } from '../store';

/** Returns true when the walker may open this stop. Index is 0-based. */
export function canOpenStop(walkId: string, index: number, isPro: boolean): boolean {
  if (UNLOCK_ALL || isPro || ownsWalk(walkId)) return true;
  if (walkId === TRIAL.walkId) return index < TRIAL.freeStops;
  return index < BROWSE_PREVIEW_STOPS;
}

/** Whether the walker can start the guided (GPS) mode for a walk. */
export function canStartWalk(walkId: string, isPro: boolean): boolean {
  return UNLOCK_ALL || isPro || ownsWalk(walkId) || walkId === TRIAL.walkId;
}

/** A walk bought on its own ($2.99), kept for good. */
export function ownsWalk(walkId: string): boolean {
  return (useAccount.getState().ownedWalks ?? []).includes(walkId);
}

/** True when all twelve walks are bought. Also re-renders when a single walk is bought, so canOpenStop is read afresh. */
export function useIsPro() {
  useAccount((s) => (s.ownedWalks ?? []).join());
  const isPro = useAccount((s) => s.isPro);
  return UNLOCK_ALL || isPro;
}
