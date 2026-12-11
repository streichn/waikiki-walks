import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, T } from '../components/ui';
import { TRIAL } from '../config';
import { useTheme } from '../theme';

/** Help: how the app works, in short questions and answers (Nick, 1 Dec 2026). About the app only; the book's own text is in About the book. */
type QA = { icon: keyof typeof Ionicons.glyphMap; q: string; a: string };

const QAS: QA[] = [
  { icon: 'navigate-circle', q: 'How do I get to the start of a walk?', a: 'Open a walk. If you are away from stop 1, tap Get to the start: the map shows you and stop 1, and Directions opens your maps app. Come back when you arrive and tap Begin walk. The Map tab shows where every walk starts.' },
  { icon: 'walk', q: 'How does the walk follow me?', a: 'Tap Begin walk. The blue dot is you, and the stop you are heading to is on the dotted line from the book\'s map. When you reach a stop, the phone tells you. Some stops are things you look at from the line, such as a street name or a building across the road: there is no alert for those, so tap Next.' },
  { icon: 'volume-high', q: 'How do I hear a stop read aloud?', a: 'Tap the speaker on the stop card. While it reads, the same button pauses and resumes. To start from another paragraph, or to start over, tap that paragraph.' },
  { icon: 'location', q: 'What does the button at the bottom left do?', a: 'It sets what happens when you reach a stop. Manual: nothing happens until you tap I\'m here. Auto: the stop opens when you arrive. Auto + voice: you hear "You\'ve arrived" and the stop is read. Changing it never stops a reading; the speaker on the stop card does that.' },
  { icon: 'pause-circle', q: 'Why did the reading pause?', a: 'A phone call, or leaving the walk screen pauses the reading. Tap the button on the stop card to carry on. Going to another stop ends the reading; that stop starts from the top.' },
  { icon: 'navigate', q: 'What do the map buttons do?', a: 'The arrow on the right changes the view: first the whole walk, then following you, then the map turning as you turn. The stacked squares under it switch between the street map and the book\'s map. Plus and minus zoom.' },
  { icon: 'albums', q: 'Map, Split, Text?', a: 'Choose how much of the screen is map and how much is the stop\'s text. You can also drag the panel up and down.' },
  { icon: 'chatbubble-ellipses', q: 'What are the underlined words?', a: 'Hawaiian words from the book\'s glossary. Tap one to see its meaning. How to say Hawaiian words has the book\'s pronunciation guide.' },
  { icon: 'close-circle', q: 'How do I stop a walk?', a: 'The back arrow takes you to the other screens while the walk keeps going. The X ends it: keep your place for next time, or start over next time.' },
  { icon: 'cloud-offline', q: 'Does it work without signal?', a: 'Yes. The text, photographs, narration and the book\'s maps are on your phone.' },
  { icon: 'gift', q: 'What is free?', a: `Walk ${TRIAL.walkId}, stops 1 to ${TRIAL.freeStops}, and the overview of every walk.` },
];

export default function Help() {
  const t = useTheme();
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 60 }}>
      {QAS.map((x) => (
        <Card key={x.q} style={{ gap: 6 }}>
          <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name={x.icon} size={20} color={t.primary} />
            <T style={{ flex: 1, fontFamily: t.font.bodyBold, fontSize: 16 }}>{x.q}</T>
          </View>
          <T>{x.a}</T>
        </Card>
      ))}
      <Card style={{ gap: 6 }}>
        <T style={{ fontFamily: t.font.bodyBold, fontSize: 16 }}>About the book</T>
        <T>The walks, photographs and glossary come from Waikīkī: Twelve Walks Through Time by Veneeta Acson, Ph.D.</T>
        <Pressable onPress={() => router.push('/about')} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
          <T style={{ color: t.primary, fontFamily: t.font.bodySemi }}>Read the book's introduction</T>
        </Pressable>
        <Pressable onPress={() => router.push({ pathname: '/about', params: { section: 'pronunciation' } })} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
          <T style={{ color: t.primary, fontFamily: t.font.bodySemi }}>How to say Hawaiian words</T>
        </Pressable>
      </Card>
    </ScrollView>
  );
}
