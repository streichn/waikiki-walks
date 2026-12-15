import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Button, Card, T } from '../components/ui';
import { getWalk, walkNo } from '../data';
import { supabase } from '../lib/auth';
import { OFFLINE_TEXT, OFFLINE_TITLE, useOnline } from '../lib/network';
import { useTheme } from '../theme';

/**
 * Report an issue (Nick, 11 Dec 2026): a problem with the app, or something on a walk that is
 * wrong or out of date. Opened from the bottom of every stop (with that stop filled in), from
 * Settings and from Profile. Saved to the reports table (server/004_reports.sql): phones can only add rows.
 * No email fallback (Nick, 15 Dec 2026). Optional location, on by default, can be unticked.
 */
export default function Report() {
  const t = useTheme();
  const { stop } = useLocalSearchParams<{ stop?: string }>();
  const [kind, setKind] = useState<'app' | 'walk'>(stop ? 'walk' : 'app');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [withLoc, setWithLoc] = useState(true);
  const online = useOnline();
  const [kb, setKb] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKb(true));
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKb(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  const w = stop ? getWalk(stop.split('-')[0]) : undefined;
  const st = w?.stops.find((s) => s.id === stop);
  const where = st && w ? `Walk ${walkNo(w.id)}, stop ${st.n}: ${st.title}` : '';
  const version = `${Constants.expoConfig?.version ?? ''} (${Constants.expoConfig?.ios?.buildNumber ?? ''})`;

  const send = async () => {
    if (message.trim().length < 3) {
      Alert.alert('Please say a little more', 'Tell us what you noticed.');
      return;
    }
    if (!online) {
      Alert.alert(OFFLINE_TITLE, `${OFFLINE_TEXT} What you typed is still here.`);
      return;
    }
    setBusy(true);
    // Where they are, only if ticked and already allowed: never a permission prompt just for a report
    let lat: number | null = null;
    let lng: number | null = null;
    if (withLoc) {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (perm.granted) {
          const p = (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
          lat = p.coords.latitude;
          lng = p.coords.longitude;
        }
      } catch {}
    }
    const { error } = supabase
      ? await supabase.from('reports').insert({ kind, stop_id: kind === 'walk' ? stop ?? null : null, message: message.trim().slice(0, 4000), contact: contact.trim() || null, app_version: version, platform: Platform.OS, lat, lng })
      : { error: new Error('offline') };
    setBusy(false);
    if (error) {
      Alert.alert('Could not send it', 'Please check your connection and try again. What you typed is still here.');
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

  // The keyboard pushes the form up and the form keeps scrolling, with a Done bar to put the keyboard away (Nick, 15 Dec 2026)
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 120 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets>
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
      <Pressable onPress={() => setWithLoc(!withLoc)} accessibilityRole="checkbox" accessibilityState={{ checked: withLoc }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 }}>
        <Ionicons name={withLoc ? 'checkbox' : 'square-outline'} size={26} color={withLoc ? t.primary : t.textMuted} />
        <T style={{ flex: 1, fontSize: 15 }}>Include where I am, so we can see where this happened</T>
      </Pressable>
      <Button label="Send" icon="send" onPress={send} loading={busy} />
    </ScrollView>
    {kb ? (
      <Pressable onPress={Keyboard.dismiss} accessibilityRole="button" accessibilityLabel="Hide the keyboard" style={{ alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 6, margin: 8, paddingHorizontal: 16, minHeight: 44, borderRadius: 22, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
        <Ionicons name="chevron-down" size={22} color={t.primary} />
        <T style={{ fontFamily: t.font.bodySemi, fontSize: 15 }} maxScale={1.4}>Done</T>
      </Pressable>
    ) : null}
    </KeyboardAvoidingView>
  );
}
