import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hibiscus } from '../../components/Flora';
import { Button, Card, T } from '../../components/ui';
import { walks } from '../../data';
import { signOut, updateDisplayName } from '../../lib/auth';
import { LENS_LIVE, TRIAL } from '../../config';
import { useAccount, useProgress, useSettings } from '../../store';
import { APP_COPYRIGHT, CONTACT_EMAIL } from '../../legal';
import about from '../../data/about.json';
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
  const welcomeAtLaunch = useSettings((st) => st.welcomeAtLaunch ?? true);
  const setSettings = useSettings((st) => st.set);
  const parts = (about as { title: string; id?: string }[]).map((x, i) => ({ ...x, i }));
  const ver = Constants.expoConfig?.version ?? '';
  const build = Constants.expoConfig?.ios?.buildNumber ?? '';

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

      {/* Nick, 11 Dec 2026: separate rows, grouped; welcome on/off right here; version and copyright at the bottom. */}
      <T variant="label">The book</T>
      <Card style={{ paddingVertical: 4 }}>
        {parts.map((x, k) => (
          <Row
            key={x.title}
            icon={x.id === 'pronunciation' ? 'language-outline' : 'book-outline'}
            label={x.id === 'pronunciation' ? 'How to say Hawaiian words' : x.title}
            onPress={() => router.push({ pathname: '/about', params: { part: String(x.i) } })}
            last={k === parts.length - 1}
          />
        ))}
      </Card>

      <T variant="label">The app</T>
      <Card style={{ paddingVertical: 4 }}>
        <View style={[styles.row, { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border }]}>
          <Ionicons name="images-outline" size={22} color={t.primary} />
          <T style={{ flex: 1 }}>Show the welcome when the app opens</T>
          <Switch value={welcomeAtLaunch} onValueChange={(v) => setSettings({ welcomeAtLaunch: v })} accessibilityLabel="Show the welcome when the app opens" />
        </View>
        <Row icon="play-circle-outline" label="See the welcome now" onPress={() => router.push('/welcome')} />
        <Row icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
        <Row icon="help-circle-outline" label="Help: how the app works" onPress={() => router.push('/help')} />
        <Row icon="scan-outline" label="What am I looking at?" note={LENS_LIVE ? undefined : 'Coming soon'} onPress={LENS_LIVE ? () => router.push('/lens') : undefined} />
        <Row icon="flag-outline" label="Report an issue" onPress={() => router.push('/report')} />
        <Row icon="mail-outline" label="Send feedback" onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Waikīkī Walks feedback')}`)} last />
      </Card>

      <T variant="label">Legal</T>
      <Card style={{ paddingVertical: 4 }}>
        <Row icon="document-text-outline" label="Terms of Use" onPress={() => router.push('/legal?doc=terms')} />
        <Row icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => router.push('/legal?doc=privacy')} />
        <Row icon="ribbon-outline" label="Credits and copyright" onPress={() => router.push('/credits')} last />
      </Card>

      {signedIn ? (
        <Card style={{ paddingVertical: 4 }}>
          <Row icon="log-out-outline" label="Sign out" onPress={signOut} />
          <Row icon="trash-outline" label="Delete account" onPress={() => router.push('/settings')} last />
        </Card>
      ) : null}

      <T variant="small" style={{ textAlign: 'center', marginTop: 4 }}>
        Waikīkī Walks{ver ? ` · version ${ver}` : ''}{build ? ` (${build})` : ''}
        {'\n'}{APP_COPYRIGHT}
        {'\n'}App by Nicholas Streicher
      </T>
    </ScrollView>
  );
}

// Three equal columns; a label may take two lines rather than run into its neighbor (Nick, 5 Dec 2026).
// Number and label shrink to fit the column with large text (Veneeta's phone, 12 Dec 2026).
function Stat({ n, label }: { n: string; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 4 }}>
      <T style={{ fontFamily: t.font.display, fontSize: 28, lineHeight: 38, color: t.primary, textAlign: 'center' }} numberOfLines={1} fit>{n}</T>
      <T variant="small" style={{ textAlign: 'center' }} numberOfLines={2} fit>{label}</T>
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
