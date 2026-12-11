import { Alert } from 'react-native';
import { create } from 'zustand';
import { getWalk } from '../data';
import type { Walk } from '../data/types';
import { useProgress } from '../store';
import * as LiveActivity from './liveActivity';
import { stop as stopSpeech } from './narration';
import { stopBackground } from './tracking';

/** Stop narration, location tracking and the Live Activity, then end the walk (keeping or clearing progress). */
export async function endWalkNow(walk: Walk, discard: boolean, finished = false) {
  stopSpeech();
  LiveActivity.end(walk);
  await stopBackground().catch(() => undefined);
  useProgress.getState().endWalk(finished, discard);
}

/** The end-walk card (components/EndWalkPrompt): which walk, and what to do once it has ended. */
export const useEndPrompt = create<{ walk?: Walk; onEnded?: () => void }>(() => ({}));

/** Ask how to end the walk: keep the walker's place, or clear it to start at stop 1 next time. The corner X keeps walking. */
export function confirmEndWalk(walk: Walk, onEnded?: () => void) {
  useEndPrompt.setState({ walk, onEnded });
}

/**
 * Only one walk is active at a time. Starting a different walk while one is under way asks first,
 * keeping the current walk's place so the walker can come back to it.
 */
export function beginWalkOrSwitch(nextId: string, go: () => void) {
  const activeId = useProgress.getState().activeWalkId;
  const current = activeId && activeId !== nextId ? getWalk(activeId) : undefined;
  if (!current) return go();
  Alert.alert(`Switch from ${current.title}?`, 'Only one walk can be active at a time. Your place in this walk is saved.', [
    { text: 'Save my place and switch', onPress: () => endWalkNow(current, false).then(go) },
    { text: 'Keep walking', style: 'cancel' },
  ]);
}
