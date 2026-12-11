import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView } from 'react-native';
import { T } from '../components/ui';
import legalText from '../data/legalText.json';
import { CONTACT_EMAIL, LEGAL_DATE, LINKS, PUBLISHER } from '../legal';
import { useTheme } from '../theme';

type Doc = { title: string; paras: { head?: string; text: string }[] };
const fill = (s: string) => s.replaceAll('{DATE}', LEGAL_DATE).replaceAll('{PUBLISHER}', PUBLISHER).replaceAll('{EMAIL}', CONTACT_EMAIL);

/** The Privacy Policy or Terms of Use, read inside the app (from legal/*.md via scripts/legal_to_ts.py). */
export default function Legal() {
  const t = useTheme();
  const { doc } = useLocalSearchParams<{ doc?: string }>();
  const d = (legalText as Record<string, Doc>)[doc === 'terms' ? 'terms' : 'privacy'];
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 60 }}>
      <Stack.Screen options={{ title: d.title }} />
      {d.paras.map((p, i) => (
        <T key={i} selectable style={{ fontSize: 16, lineHeight: 24 }}>
          {p.head ? <T style={{ fontFamily: t.font.bodyBold, fontSize: 16 }}>{p.head}. </T> : null}
          {fill(p.text)}
        </T>
      ))}
      {CONTACT_EMAIL.includes('@') ? (
        <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Waikīkī Walks: my data')}`)}>
          <T style={{ color: t.primary, fontFamily: t.font.bodyBold }}>Email {CONTACT_EMAIL}</T>
        </Pressable>
      ) : null}
      {doc === 'terms' ? (
        <Pressable onPress={() => Linking.openURL(LINKS.appleEula)}>
          <T style={{ color: t.primary }}>Apple's Standard License Agreement</T>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
