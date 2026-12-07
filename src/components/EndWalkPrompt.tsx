import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { endWalkNow, useEndPrompt } from '../lib/endWalk';
import { useTheme } from '../theme';
import { Button, IconButton, T } from './ui';

/** "End this walk?" with two choices; the X in the corner closes it and the walk goes on (Nick, 30 Nov 2026). */
export function EndWalkPrompt() {
  const t = useTheme();
  const { walk, onEnded } = useEndPrompt();
  const close = () => useEndPrompt.setState({ walk: undefined, onEnded: undefined });
  const end = (discard: boolean) => {
    if (!walk) return;
    close();
    endWalkNow(walk, discard).then(onEnded);
  };
  return (
    <Modal visible={!!walk} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close} accessible={false}>
        <Pressable style={[styles.card, { backgroundColor: t.card }]} accessibilityViewIsModal onPress={() => undefined}>
          <View style={styles.head}>
            <T variant="title" header style={{ flex: 1 }}>End this walk?</T>
            <IconButton icon="close" label="Close, keep walking" onPress={close} size={18} style={styles.x} />
          </View>
          <View style={{ gap: 10, marginTop: 14 }}>
            <Button label="End and save my place" icon="bookmark" onPress={() => end(false)} />
            <Button kind="outline" label="End and start over next time" icon="refresh" onPress={() => end(true)} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  card: { borderRadius: 22, padding: 20 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  x: { width: 36, height: 36, borderRadius: 18 },
});
