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
let toggledAt = 0; // when this app last paused or resumed the reading itself

// Keep reading with the screen locked or the phone in a pocket, and with the silent switch on.
// Never two sounds at once (Nick, 7 Dec 2026, after Veneeta heard audio overlapping): 'doNotMix' pauses music,
// podcasts or videos in other apps while a stop is read, as audiobook and podcast apps do, instead of only
// lowering them. It is also what iOS needs to show the reading on the lock screen with its pause button.
async function ensureMode() {
  if (modeSet) return;
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
  modeSet = true;
}

/**
 * A stop's recording, only while it reads the stop's current text (6 Dec 2026): `h` is the hash of the text it
 * was recorded from, `nh` the hash of the text now (both from scripts/build_data.py). When Veneeta changes a stop,
 * its old recording would read her old words with the highlight on the wrong paragraph, so it waits for a new one.
 */
function recording(stop: Stop) {
  const rec = NARRATION[stop.id];
  return rec && (!stop.nh || rec.h === stop.nh) ? rec : undefined;
}

export function hasRecording(stop: Stop | undefined): boolean {
  return !!stop && !!recording(stop);
}

// Every player this module has made and not yet released. Stopping releases all of them, not only the
// newest, so a player that slipped out of `player` during a quick double tap can never keep talking.
const live = new Set<AudioPlayer>();
function make(source: Parameters<typeof createAudioPlayer>[0], opts?: Parameters<typeof createAudioPlayer>[1]): AudioPlayer {
  const p = createAudioPlayer(source, opts);
  live.add(p);
  return p;
}
function release(p: AudioPlayer) {
  live.delete(p);
  try { p.clearLockScreenControls(); } catch { /* not shown */ }
  try { p.pause(); } catch { /* already released */ }
  try { p.remove(); } catch { /* already released */ }
}

/** Shows the reading on the lock screen and in Control Center, with pause and play, so it can be stopped without unlocking. */
function onLockScreen(p: AudioPlayer, stop: Stop) {
  try { p.setActiveForLockScreen(true, { title: `Stop ${stop.n}: ${stop.title}`, artist: 'Waikīkī Walks' }); } catch { /* older build */ }
}

function clear() {
  [...live].forEach(release);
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
  const rec = recording(stop);
  stopAll();
  const mine = ticket;
  if (!rec) return false;
  await ensureMode();
  if (mine !== ticket) return true;
  const p = make(rec.file, { updateInterval: 300 });
  player = p;
  starts = rec.starts;
  p.addListener('playbackStatusUpdate', (s) => {
    if (player !== p) return;
    if (s.didJustFinish) return clear();
    // A phone call or another app can pause the voice; show it as paused so Resume picks up where it stopped.
    const settled = Date.now() - toggledAt > 1200; // a status sent just before our own Pause or Resume can be stale
    if (!s.playing && !useNarration.getState().paused && s.currentTime > 0.5 && settled) useNarration.setState({ paused: true });
    // Play pressed on the lock screen or in Control Center: show it as reading again.
    if (s.playing && useNarration.getState().paused && settled) useNarration.setState({ paused: false });
    let k = 0;
    while (k + 1 < starts.length && s.currentTime >= starts[k + 1]) k++;
    if (useNarration.getState().paragraph !== k - 1) useNarration.setState({ paragraph: k - 1 });
  });
  const rate = useSettings.getState().speechRate ?? 1;
  if (rate !== 1) p.setPlaybackRate(rate, 'medium');
  const from = starts[Math.min(fromParagraph, starts.length - 1)] ?? 0;
  if (from > 0) await p.seekTo(from).catch(() => undefined);
  // A newer play or a Stop came in while seeking: this one has already been released and must stay silent.
  if (mine !== ticket || player !== p) return true;
  p.play();
  toggledAt = Date.now();
  onLockScreen(p, stop);
  useNarration.setState({ speakingStopId: stop.id, paragraph: fromParagraph - 1, paused: false });
  return true;
}

/** Arriving with voice on (Nick, 2 Dec 2026): "You've arrived." in the narration voice, then the stop from its title. */
const ARRIVED = require('../../assets/cues/arrived.mp3');
export async function playArrival(stop: Stop): Promise<boolean> {
  if (!recording(stop)) return false;
  stopAll();
  const mine = ticket;
  await ensureMode();
  if (mine !== ticket) return true;
  const cue = make(ARRIVED);
  player = cue;
  starts = [];
  cue.addListener('playbackStatusUpdate', (s) => {
    if (player !== cue || mine !== ticket) return;
    if (s.didJustFinish) play(stop);
  });
  cue.play();
  onLockScreen(cue, stop);
  useNarration.setState({ speakingStopId: stop.id, paragraph: -1, paused: false });
  return true;
}

/** Stops everything this app is playing, at once. */
export async function stop() {
  stopAll();
}

/** Pause, keeping the place (Nick, 1 Dec 2026): leaving the walk screen, a call, or a Hawaiian word pauses; Resume carries on. */
export function pause() {
  if (!player || useNarration.getState().paused) return;
  player.pause();
  toggledAt = Date.now();
  useNarration.setState({ paused: true });
}

export async function togglePause() {
  const s = useNarration.getState();
  if (!s.speakingStopId || !player) return;
  if (s.paused) player.play();
  else player.pause();
  toggledAt = Date.now();
  useNarration.setState({ paused: !s.paused });
}

/** Plays a stop, or says it is not recorded yet. */
export async function listen(stop: Stop) {
  if (!(await play(stop))) Alert.alert('Not recorded yet', 'Narration for this stop is still being recorded.');
}
