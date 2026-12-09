import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hibiscus } from '../../components/Flora';
import { Button, Card, T } from '../../components/ui';
import { walks } from '../../data';
import about from '../../data/about.json';
import { signOut, updateDisplayName } from '../../lib/auth';
import { LENS_LIVE, TRIAL } from '../../config';
import { useAccount, useProgress } from '../../store';
import { useIsPro } from '../../lib/access';
import { useTheme } from '../../theme';

export default function Profile() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useAccount((s) => s.profile);
  const isPro = useIsPro();
  const passExpiry = useAccount((s) => s.passExpiry ?? 0);
  const passKind = useAccount((s) => s.passKind);
  const walkUntil = useAccount((s) => s.walkUntil ?? {});
  const openWalks = Object.keys(walkUntil).filter((w) => walkUntil[w] > Date.now());
  const endDate = (ms: number) => new Date(ms).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
  const progress = useProgress((s) => s.progress);
  const finished = Object.values(progress).filter((p) => p.finishedAt).length;
  const visited = Object.values(progress).reduce((a, p) => a + p.visited.length, 0);
  const totalStops = walks.reduce((a, w) => a + w.stops.length, 0);
  const signedIn = profile && profile.provider !== 'guest';
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 140, gap: 16 }}>
      <View style={styles.head}>
        {profile?.avatarUrl ? (
          <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }]}>
            <Hibiscus size={52} color={t.accent} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          {editing ? (
            <TextInput
              value={name}
              onChangeText={setName}
              autoFocus
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={async () => {
                setEditing(false);
                await updateDisplayName(name.trim()).catch((e) => Alert.alert('Could not save', String(e?.message ?? e)));
              }}
              style={{ fontFamily: t.font.display, fontSize: 24, color: t.text, borderBottomWidth: 1, borderColor: t.primary, paddingVertical: 2 }}
              accessibilityLabel="Display name"
            />
          ) : (
            <Pressable disabled={!signedIn} onPress={() => { setName(profile?.name ?? ''); setEditing(true); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <T variant="title">{signedIn ? profile?.name || 'Walker' : 'Guest walker'}</T>
              {signedIn ? <Ionicons name="pencil" size={16} color={t.textMuted} /> : null}
            </Pressable>
          )}
          <T variant="small">{signedIn ? profile?.email : 'Sign in to save your progress across devices'}</T>
        </View>
      </View>

      {!signedIn ? <Button label="Sign in or create account" icon="log-in" onPress={() => router.push('/auth')} /> : null}

      {/* Each of the book's opening sections opens on its own page (Nick, 8 Dec 2026). */}
      <Card style={{ paddingVertical: 4 }}>
        <T variant="label" style={{ paddingTop: 10 }}>FROM THE BOOK</T>
        {(about as { title: string }[]).map((s, i) => (
          <Row key={s.title} icon={BOOK_ICONS[i] ?? 'book-outline'} label={s.title} onPress={() => router.push({ pathname: '/about', params: { part: String(i) } })} />
        ))}
        <Row icon="ribbon-outline" label="Credits and copyright" onPress={() => router.push('/credits')} last />
      </Card>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
        <Stat n={`${finished}`} label="walks finished" />
        <Stat n={`${visited}`} label="stops visited" />
        <Stat n={`${Math.round((visited / Math.max(1, totalStops)) * 100)}%`} label="of the book" />
      </Card>

      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name={isPro ? 'ribbon' : 'lock-open'} size={20} color={isPro ? t.goldInk : t.primary} />
          <T variant="h2">{isPro ? 'All twelve walks open' : openWalks.length ? `Walk ${openWalks.join(', ')} open` : 'Free preview'}</T>
        </View>
        <T variant="small">
          {isPro
            ? `Every walk is open until ${endDate(passExpiry)}. Mahalo for supporting the book.`
            : openWalks.length
              ? openWalks.map((w) => `Walk ${w} is open until ${endDate(walkUntil[w])}.`).join(' ')
              : `Walk ${TRIAL.walkId}, stops 1 to ${TRIAL.freeStops}, is free. Open a walk for a week, or every walk for a week, a month or a year. One charge, nothing renews.`}
        </T>
        {/* Passes are bought once and end on their date; nothing renews. */}
        {passKind === '1y' && isPro ? null : <Button kind="accent" icon="sparkles" label={isPro ? 'Add more time' : openWalks.length ? 'Add walks' : 'Unlock walks'} onPress={() => router.push('/paywall')} />}
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        <Row icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
        <Row icon="scan-outline" label="What am I looking at?" note={LENS_LIVE ? undefined : 'Coming soon'} onPress={LENS_LIVE ? () => router.push('/lens') : undefined} />
        <Row icon="help-circle-outline" label="Help: how the app works" onPress={() => router.push('/help')} />
        <Row icon="images-outline" label="Show the introduction" onPress={() => router.push('/welcome')} />
        <Row icon="mail-outline" label="Send feedback" onPress={() => Linking.openURL('mailto:?subject=Waik%C4%AB%C4%AB%20Walks%20feedback')} last={!signedIn} />
        {signedIn ? <Row icon="log-out-outline" label="Sign out" onPress={signOut} last /> : null}
      </Card>
    </ScrollView>
  );
}

// Icons for the book's opening sections, in about.json order: Dedications, Foreword, Introduction,
// Hawaiian Language and Guide to Pronunciation, Hawaiian Monarchy and Some Historic Dates, Wahi Pana.
const BOOK_ICONS: (keyof typeof Ionicons.glyphMap)[] = ['heart-outline', 'reader-outline', 'book-outline', 'chatbubbles-outline', 'calendar-outline', 'leaf-outline'];

// Three equal columns; a label may take two lines rather than run into its neighbor (Nick, 5 Dec 2026).
function Stat({ n, label }: { n: string; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4 }}>
      <T style={{ fontFamily: t.font.display, fontSize: 28, color: t.primary }} numberOfLines={1}>{n}</T>
      <T variant="small" style={{ textAlign: 'center' }} numberOfLines={2}>{label}</T>
    </View>
  );
}

function Row({ icon, label, onPress, last, note }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress?: () => void; last?: boolean; note?: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityState={{ disabled: !onPress }} style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border }]}>
      <Ionicons name={icon} size={22} color={onPress ? t.primary : t.textMuted} />
      <T style={{ flex: 1, color: onPress ? t.text : t.textMuted }}>{label}</T>
      {note ? <T style={{ color: t.textMuted, fontSize: 13 }}>{note}</T> : <Ionicons name="chevron-forward" size={18} color={t.textMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 68, height: 68, borderRadius: 34 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
});
