import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Alert } from 'react-native';
import { create } from 'zustand';
import { NARRATION } from '../data/narration';
import type { Stop } from '../data/types';
import { useSettings } from '../store';

/**
 * Read-aloud plays the recorded narration only; there is no phone voice (Nick, 28 Nov 2026).
 * Each stop is one file (scripts/audio/bundle_native.py) with the start time of the title line and
 * each paragraph, so the text being read can be highlighted. A stop not yet recorded says so instead.
 */

type NarrationState = {
  speakingStopId?: string;
  paragraph: number; // which paragraph is being read, for highlighting (-1: the title line)
  paused: boolean;
};

export const useNarration = create<NarrationState>(() => ({ speakingStopId: undefined, paragraph: -1, paused: false }));

let player: AudioPlayer | null = null;
let starts: number[] = [];
let modeSet = false;

// Keep reading with the screen locked or the phone in a pocket, and with the silent switch on; pause other audio while the voice reads (the lock screen controls need this).
async function ensureMode() {
  if (modeSet) return;
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
  modeSet = true;
}

export function hasRecording(stop: Stop | undefined): boolean {
  return !!stop && !!NARRATION[stop.id];
}

function clear() {
  // Take the reading off the lock screen too (Nick, 11 Dec 2026: ending a walk left the audio card there).
  try {
    player?.clearLockScreenControls();
  } catch {
    // older builds without lock screen controls
  }
  player?.remove();
  player = null;
  starts = [];
  useNarration.setState({ speakingStopId: undefined, paragraph: -1, paused: false });
}

// One voice at a time (Nick, 1 Dec 2026): every new play stops whatever is playing.
// Each call takes a ticket; a call whose ticket is stale after its await gives way to the newer one.
let ticket = 0;
function stopAll() {
  ticket++;
  clear();
}

/** Plays a stop's narration from the start, or from a paragraph. Returns false when it is not recorded yet. */
export async function play(stop: Stop, fromParagraph = 0): Promise<boolean> {
  const rec = NARRATION[stop.id];
  stopAll();
  const mine = ticket;
  if (!rec) return false;
  await ensureMode();
  if (mine !== ticket) return true;
  const p = createAudioPlayer(rec.file, { updateInterval: 300 });
  player = p;
  starts = rec.starts;
  p.addListener('playbackStatusUpdate', (s) => {
    if (player !== p) return;
    if (s.didJustFinish) return clear();
    // A phone call or another app can pause the voice; show it as paused so Resume picks up where it stopped.
    if (!s.playing && !useNarration.getState().paused && s.currentTime > 0.5) useNarration.setState({ paused: true });
    // Play from the lock screen clears the paused state here
    if (s.playing && useNarration.getState().paused) useNarration.setState({ paused: false });
    let k = 0;
    while (k + 1 < starts.length && s.currentTime >= starts[k + 1]) k++;
    if (useNarration.getState().paragraph !== k - 1) useNarration.setState({ paragraph: k - 1 });
  });
  // Lock screen and Control Center: stop title, Pause and Play, no skip buttons (Nick, 7 Dec 2026)
  try {
    p.setActiveForLockScreen(true, { title: `${stop.n}. ${stop.title}`, artist: 'Veneeta Acson', albumTitle: 'Waikīkī Walks' }, { showSeekForward: false, showSeekBackward: false });
  } catch {
    // older builds without the lock screen module still play
  }
  const rate = useSettings.getState().speechRate ?? 1;
  if (rate !== 1) p.setPlaybackRate(rate, 'medium');
  const from = starts[Math.min(fromParagraph, starts.length - 1)] ?? 0;
  if (from > 0) await p.seekTo(from).catch(() => undefined);
  // Another read started while this one was seeking (an arrival and a tap together): give way, or two voices play at once.
  if (mine !== ticket || player !== p) {
    p.remove();
    return true;
  }
  p.play();
  useNarration.setState({ speakingStopId: stop.id, paragraph: fromParagraph - 1, paused: false });
  return true;
}

/** Arriving with voice on (Nick, 2 Dec 2026): "You've arrived." in the narration voice, then the stop from its title. */
const ARRIVED = require('../../assets/cues/arrived.mp3');
export async function playArrival(stop: Stop): Promise<boolean> {
  if (!NARRATION[stop.id]) return false;
  stopAll();
  const mine = ticket;
  await ensureMode();
  if (mine !== ticket) return true;
  const cue = createAudioPlayer(ARRIVED);
  player = cue;
  starts = [];
  cue.addListener('playbackStatusUpdate', (s) => {
    if (player !== cue || mine !== ticket) return;
    if (s.didJustFinish) play(stop);
  });
  cue.play();
  useNarration.setState({ speakingStopId: stop.id, paragraph: -1, paused: false });
  return true;
}

export async function stop() {
  player?.pause();
  stopAll();
}

/** Pause, keeping the place (Nick, 1 Dec 2026): leaving the walk screen, a call, or a Hawaiian word pauses; Resume carries on. */
export function pause() {
  if (!player || useNarration.getState().paused) return;
  player.pause();
  useNarration.setState({ paused: true });
}

export async function togglePause() {
  const s = useNarration.getState();
  if (!s.speakingStopId || !player) return;
  if (s.paused) player.play();
  else player.pause();
  useNarration.setState({ paused: !s.paused });
}

/** Plays a stop, or says it is not recorded yet. */
export async function listen(stop: Stop) {
  if (!(await play(stop))) Alert.alert('Not recorded yet', 'Narration for this stop is still being recorded.');
}
