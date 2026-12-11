import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Card, T } from '../components/ui';
import { CONTACT_EMAIL } from '../legal';
import { useTheme } from '../theme';

/**
 * Help: how the app works (Nick, 11 Dec 2026). A search box, the questions people ask first,
 * then everything else in groups that open when tapped. No prices here: the walk list and the
 * purchase screen show what is included and what it costs, straight from the store.
 */
type QA = { q: string; a: string };
type Group = { title: string; icon: keyof typeof Ionicons.glyphMap; items: QA[] };

const FIRST: QA[] = [
  { q: 'How do I start a walk?', a: 'Open a walk from Walks or the Map. If you are away from stop 1, tap Get to the start: the map shows you and stop 1, and Directions opens your maps app. When you arrive, tap Begin walk.' },
  { q: 'Does it work without signal?', a: 'Yes. The text, photographs, narration and the book\'s maps are on your phone.' },
  { q: 'Why does the app ask for my location?', a: 'To show the blue dot and tell you when you reach a stop. Your location stays on your phone and is never sent to us.' },
  { q: 'How does the walk follow me?', a: 'Tap Begin walk. The blue dot is you, and the stop you are heading to is on the dotted line from the book\'s map. When you reach a stop, the phone tells you. Some stops are things you look at from the line, such as a street name or a building across the road: there is no alert for those, so tap Next.' },
  { q: 'What is included, and what does it cost?', a: 'The walk list and the purchase screen show what is included and the current prices.' },
];

const GROUPS: Group[] = [
  {
    title: 'Using the map',
    icon: 'map',
    items: [
      { q: 'What do the map buttons do?', a: 'The arrow on the right changes the view: first the whole walk, then following you, then the map turning as you turn. The stacked squares under it switch between the street map and the book\'s map. Plus and minus zoom.' },
      { q: 'Map, Split, Text?', a: 'Choose how much of the screen is map and how much is the stop\'s text. You can also drag the panel up and down.' },
      { q: 'How do I see only the map?', a: 'On the Map tab, tap the arrow on the walk panel to tuck it away. Tap Choose a walk to bring it back.' },
      { q: 'What does the button at the bottom left do?', a: 'It sets what happens when you reach a stop. Manual: nothing happens until you tap I\'m here. Auto: the stop opens when you arrive. Auto + voice: you hear "You\'ve arrived" and the stop is read.' },
    ],
  },
  {
    title: 'Listening',
    icon: 'volume-high',
    items: [
      { q: 'How do I hear a stop read aloud?', a: 'Tap the speaker on the stop card. While it reads, the same button pauses and resumes. To start from another paragraph, or to start over, tap that paragraph.' },
      { q: 'Why did the reading pause?', a: 'A phone call, or leaving the walk screen pauses the reading. Tap the button on the stop card to carry on. Going to another stop ends the reading; that stop starts from the top.' },
      { q: 'What are the underlined words?', a: 'Hawaiian words from the book\'s glossary. Tap one to see its meaning. How to say Hawaiian words, on Profile, has the book\'s pronunciation guide.' },
    ],
  },
  {
    title: 'Walks and stops',
    icon: 'walk',
    items: [
      { q: 'How do I stop a walk?', a: 'The back arrow takes you to the other screens while the walk keeps going. The X ends it: keep your place for next time, or start over next time.' },
      { q: 'I found a mistake. How do I tell you?', a: 'At the bottom of every stop, tap Report an issue with this stop. For a problem with the app itself, use Report an issue on Profile or in Settings.' },
      { q: 'Can I make the text bigger?', a: 'Yes. The app follows your phone\'s text size, and Settings has its own text size too.' },
    ],
  },
  {
    title: 'Buying walks',
    icon: 'bag-handle',
    items: [
      { q: 'Does anything renew?', a: 'No. Each purchase is a one-time charge, open for the time it says.' },
      { q: 'I bought a walk on another phone.', a: 'On the purchase screen, tap Restore purchases while signed in to the same Apple or Google account.' },
      { q: 'Refunds?', a: 'Apple or Google handle payment and refunds.' },
    ],
  },
  {
    title: 'Your account',
    icon: 'person-circle',
    items: [
      { q: 'Do I need an account?', a: 'No. You can use the app as a guest. An account keeps your progress across phones.' },
      { q: 'How do I delete my account?', a: 'Settings, then Delete my account. It removes your account and synced data.' },
    ],
  },
];

export default function Help() {
  const t = useTheme();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const needle = q.trim().toLowerCase();
  const hits = useMemo(
    () => (needle ? [...FIRST, ...GROUPS.flatMap((g) => g.items)].filter((x) => (x.q + ' ' + x.a).toLowerCase().includes(needle)) : []),
    [needle],
  );

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, borderRadius: 14, paddingHorizontal: 12, minHeight: 46 }}>
        <Ionicons name="search" size={18} color={t.textMuted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search help" placeholderTextColor={t.textMuted} style={{ flex: 1, color: t.text, fontFamily: t.font.body, fontSize: 16, paddingVertical: 10 }} accessibilityLabel="Search help" returnKeyType="search" clearButtonMode="while-editing" />
      </View>

      {needle ? (
        hits.length ? hits.map((x) => <Answer key={x.q} x={x} />) : <T variant="small">Nothing found. Try another word, or send feedback below.</T>
      ) : (
        <>
          <T variant="label">Asked most</T>
          {FIRST.map((x) => <Answer key={x.q} x={x} />)}
          <T variant="label" style={{ marginTop: 8 }}>More help</T>
          {GROUPS.map((g) => (
            <Card key={g.title} style={{ paddingVertical: 4 }}>
              <Pressable onPress={() => setOpen((o) => ({ ...o, [g.title]: !o[g.title] }))} accessibilityRole="button" accessibilityState={{ expanded: !!open[g.title] }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 }}>
                <Ionicons name={g.icon} size={20} color={t.primary} />
                <T style={{ flex: 1, fontFamily: t.font.bodyBold, fontSize: 16 }}>{g.title}</T>
                <Ionicons name={open[g.title] ? 'chevron-up' : 'chevron-down'} size={18} color={t.textMuted} />
              </Pressable>
              {open[g.title] ? <View style={{ gap: 12, paddingBottom: 10 }}>{g.items.map((x) => <QAView key={x.q} x={x} />)}</View> : null}
            </Card>
          ))}
        </>
      )}

      <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Waikīkī Walks feedback')}`)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center', marginTop: 8 }}>
        <T style={{ color: t.primary, fontFamily: t.font.bodySemi }}>Questions? Send feedback</T>
      </Pressable>
      <Pressable onPress={() => router.push('/legal?doc=terms')} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
        <T style={{ color: t.primary, fontFamily: t.font.bodySemi }}>Terms of Use and Privacy Policy</T>
      </Pressable>
    </ScrollView>
  );
}

function Answer({ x }: { x: QA }) {
  return (
    <Card style={{ gap: 6 }}>
      <QAView x={x} />
    </Card>
  );
}

function QAView({ x }: { x: QA }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View accessibilityRole="header">
        <T style={{ fontFamily: t.font.bodyBold, fontSize: 16 }}>{x.q}</T>
      </View>
      <T>{x.a}</T>
    </View>
  );
}
