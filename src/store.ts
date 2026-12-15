import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';
/** Read aloud: each stop is read as you open it. GPS linked: read when you arrive. Off: silent. */
export type AudioMode = 'read' | 'gps' | 'off';

type SettingsState = {
  themeMode: ThemeMode;
  autoNarrate: boolean; // older setting: read on arrival. Superseded by audioMode.
  audioMode?: AudioMode;
  arrivalAlerts: boolean; // GPS arrival detection
  arrivalRadius: number; // meters
  speechRate: number; // 0.7 to 1.3
  voiceId?: string;
  haptics: boolean;
  textScale: number; // 0.85 to 1.6
  sideMargin: number; // reading text side margin in points, 6 to 28
  lineSpacing: number; // multiplier on line height, 0.9 to 1.4
  units: 'imperial' | 'metric';
  onboarded: boolean;
  welcomeAtLaunch: boolean; // show the welcome each time the app opens, until unticked on the welcome itself or in Settings
  legalAccepted?: number; // the LEGAL_VERSION agreed to on the sign-in screen
  coachSeen?: boolean; // the first-walk tips (WalkCoach) have been shown or skipped
  introVersion: number; // the welcome slides last seen; a new INTRO_VERSION shows them once more
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      autoNarrate: false,
      arrivalAlerts: true,
      arrivalRadius: 35,
      speechRate: 1.0,
      voiceId: undefined,
      haptics: true,
      textScale: 1,
      sideMargin: 20,
      lineSpacing: 1,
      units: 'imperial',
      onboarded: false,
      introVersion: 0,
      welcomeAtLaunch: true,
      set: (patch) => set(patch),
    }),
    { name: 'settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** The audio mode, from older installs' on-arrival switch until one is chosen. */
/**
 * How the walk moves along (Nick, 2 Dec 2026), one button tapped through three:
 * manual (tap I'm here), auto (the stop opens when you arrive), voice (it opens and is read, after "You've arrived").
 * Kept in the two older settings so Settings and background alerts keep working.
 */
export type NavMode = 'manual' | 'auto' | 'voice';
export function navModeOf(s: { arrivalAlerts: boolean; audioMode?: AudioMode; autoNarrate: boolean }): NavMode {
  if (!s.arrivalAlerts) return 'manual';
  return audioModeOf(s) === 'gps' ? 'voice' : 'auto';
}
export function navModeSettings(m: NavMode): { arrivalAlerts: boolean; audioMode: AudioMode } {
  return m === 'manual' ? { arrivalAlerts: false, audioMode: 'off' } : m === 'auto' ? { arrivalAlerts: true, audioMode: 'off' } : { arrivalAlerts: true, audioMode: 'gps' };
}

export function audioModeOf(s: { audioMode?: AudioMode; autoNarrate: boolean }): AudioMode {
  return s.audioMode ?? (s.autoNarrate ? 'gps' : 'off');
}

export type WalkProgress = {
  current: number; // index into stops
  visited: number[]; // stop indexes the walker has reached
  startedAt: number;
  finishedAt?: number;
};

type ProgressState = {
  activeWalkId?: string;
  progress: Record<string, WalkProgress>;
  favorites: string[]; // stop ids
  startWalk: (walkId: string, at?: number) => void;
  goTo: (walkId: string, index: number) => void;
  markVisited: (walkId: string, index: number) => void;
  /** End the active walk. `discard` clears its progress so it starts at stop 1 next time. */
  endWalk: (finished: boolean, discard?: boolean) => void;
  toggleFavorite: (stopId: string) => void;
  reset: () => void;
  /** Clear one walk's progress so it starts again at stop 1. */
  resetWalk: (walkId: string) => void;
};

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      activeWalkId: undefined,
      progress: {},
      favorites: [],
      startWalk: (walkId, at = 0) => {
        const existing = get().progress[walkId];
        set({
          activeWalkId: walkId,
          progress: {
            ...get().progress,
            [walkId]: existing && !existing.finishedAt
              ? { ...existing, current: at || existing.current }
              : { current: at, visited: [], startedAt: Date.now() },
          },
        });
      },
      goTo: (walkId, index) => {
        const p = get().progress[walkId];
        if (!p) return;
        set({ progress: { ...get().progress, [walkId]: { ...p, current: index } } });
      },
      markVisited: (walkId, index) => {
        const p = get().progress[walkId];
        if (!p || p.visited.includes(index)) return;
        set({ progress: { ...get().progress, [walkId]: { ...p, visited: [...p.visited, index] } } });
      },
      endWalk: (finished, discard) => {
        const id = get().activeWalkId;
        if (!id) return;
        const p = get().progress[id];
        if (discard) {
          const { [id]: _drop, ...rest } = get().progress;
          set({ activeWalkId: undefined, progress: rest });
          return;
        }
        set({
          activeWalkId: undefined,
          progress: finished && p ? { ...get().progress, [id]: { ...p, finishedAt: Date.now() } } : get().progress,
        });
      },
      toggleFavorite: (stopId) => {
        const f = get().favorites;
        set({ favorites: f.includes(stopId) ? f.filter((x) => x !== stopId) : [...f, stopId] });
      },
      reset: () => set({ activeWalkId: undefined, progress: {}, favorites: [] }),
      resetWalk: (walkId) => {
        const { [walkId]: _drop, ...rest } = get().progress;
        set({ progress: rest, activeWalkId: get().activeWalkId === walkId ? undefined : get().activeWalkId });
      },
    }),
    { name: 'progress', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export type Profile = {
  id: string;
  name?: string | null;
  email?: string | null;
  provider: 'apple' | 'google' | 'email' | 'guest';
  avatarUrl?: string | null;
};

type AccountState = {
  profile?: Profile;
  isPro: boolean; // an all-walks pass was running when purchases were last read; check passOpen() for now
  passExpiry?: number; // all-walks pass end time (ms)
  passKind?: '7d' | '30d' | '1y';
  walkUntil: Record<string, number>; // single walks: walk id -> end time (ms)
  setHoldings: (h: { passExpiry?: number; passKind?: '7d' | '30d' | '1y'; walkUntil: Record<string, number> }) => void;
  setProfile: (p?: Profile) => void;
};

export const useAccount = create<AccountState>()(
  persist(
    (set) => ({
      profile: undefined,
      isPro: false,
      setProfile: (profile) => set({ profile }),
      passExpiry: undefined,
      passKind: undefined,
      walkUntil: {},
      setHoldings: (h) => set({ ...h, isPro: (h.passExpiry ?? 0) > Date.now() }),
    }),
    { name: 'account', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
