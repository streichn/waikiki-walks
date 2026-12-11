import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Button, Card, T } from '../components/ui';
import { getWalk, walkNo } from '../data';
import { CONTACT_EMAIL } from '../legal';
import { supabase } from '../lib/auth';
import { useTheme } from '../theme';

/**
 * Report an issue (Nick, 11 Dec 2026): a problem with the app, or something on a walk that is
 * wrong or out of date. Opened from the bottom of every stop (with that stop filled in), from
 * Settings and from Profile. Saved to the reports table (server/004_reports.sql); if that fails
 * or the phone is offline, it offers to send the same report by email instead.
 */
export default function Report() {
  const t = useTheme();
  const { stop } = useLocalSearchParams<{ stop?: string }>();
  const [kind, setKind] = useState<'app' | 'walk'>(stop ? 'walk' : 'app');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const w = stop ? getWalk(stop.split('-')[0]) : undefined;
  const st = w?.stops.find((s) => s.id === stop);
  const where = st && w ? `Walk ${walkNo(w.id)}, stop ${st.n}: ${st.title}` : '';
  const version = `${Constants.expoConfig?.version ?? ''} (${Constants.expoConfig?.ios?.buildNumber ?? ''})`;

  const email = () => {
    const body = `${kind === 'walk' ? `Something on a walk${where ? `\n${where}` : ''}` : 'A problem with the app'}\n\n${message}\n\nApp ${version}, ${Platform.OS}`;
    Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Waikīkī Walks: report')}&body=${encodeURIComponent(body)}`).catch(() => undefined);
  };

  const send = async () => {
    if (message.trim().length < 3) {
      Alert.alert('Please say a little more', 'Tell us what you noticed.');
      return;
    }
    setBusy(true);
    const { error } = supabase
      ? await supabase.from('reports').insert({ kind, stop_id: kind === 'walk' ? stop ?? null : null, message: message.trim().slice(0, 4000), contact: contact.trim() || null, app_version: version, platform: Platform.OS })
      : { error: new Error('offline') };
    setBusy(false);
    if (error) {
      Alert.alert('Could not send it here', 'Would you like to send it by email instead?', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Email', onPress: email },
      ]);
      return;
    }
    Alert.alert('Mahalo!', 'Thank you. We read every report.');
    router.back();
  };

  const Choice = ({ k, icon, label }: { k: 'app' | 'walk'; icon: keyof typeof Ionicons.glyphMap; label: string }) => (
    <Pressable onPress={() => setKind(k)} accessibilityRole="radio" accessibilityState={{ checked: kind === k }} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, borderWidth: 2, borderColor: kind === k ? t.primary : t.border, backgroundColor: t.card, minHeight: 52 }}>
      <Ionicons name={icon} size={20} color={kind === k ? t.primary : t.textMuted} />
      <T style={{ flex: 1, fontFamily: t.font.bodySemi, fontSize: 15 }}>{label}</T>
    </Pressable>
  );

  const box = { borderWidth: 1, borderColor: t.border, backgroundColor: t.card, borderRadius: 14, padding: 12, color: t.text, fontFamily: t.font.body, fontSize: 16 } as const;

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Report an issue' }} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Choice k="walk" icon="book-outline" label="Something on a walk" />
        <Choice k="app" icon="phone-portrait-outline" label="The app" />
      </View>
      {kind === 'walk' && where ? (
        <Card>
          <T variant="small">About</T>
          <T style={{ fontFamily: t.font.bodySemi }}>{where}</T>
        </Card>
      ) : null}
      <T>{kind === 'walk' ? 'What is wrong or out of date? For example a place that has closed, a name or a date.' : 'What happened, and what were you doing?'}</T>
      <TextInput value={message} onChangeText={setMessage} multiline maxLength={4000} placeholder="Type here" placeholderTextColor={t.textMuted} style={[box, { minHeight: 140, textAlignVertical: 'top' }]} accessibilityLabel="Your report" />
      <T variant="small">Your email, if you would like a reply (optional)</T>
      <TextInput value={contact} onChangeText={setContact} maxLength={200} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="you@example.com" placeholderTextColor={t.textMuted} style={box} accessibilityLabel="Your email, optional" />
      <Button label="Send" icon="send" onPress={send} loading={busy} />
      <Pressable onPress={email} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center' }}>
        <T style={{ color: t.primary, fontFamily: t.font.bodySemi }}>Or send it by email</T>
      </Pressable>
    </ScrollView>
  );
}
