import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { copy } from '../content/copy';
import { excusesAsSchedule, type Excuse } from '../lib/excuses';
import { formatClock } from '../lib/time';
import { colors, radius, space, type } from '../theme/tokens';
import { SmallButton } from './ui';

/**
 * Copy / share only. No timers, notifications or prompts: the user (or a passenger)
 * handles these before or outside of driving.
 */
export function ExcuseList({ excuses, onShuffle }: { excuses: Excuse[]; onShuffle: () => void }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (id: string, text: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
  };

  return (
    <View>
      <View style={styles.safety}>
        <Text style={styles.safetyText}>🚦 {copy.route.excusesSafety}</Text>
      </View>
      {excuses.map((e) => (
        <View key={e.id} style={styles.bubbleRow}>
          <Text style={styles.when}>{e.sendAt ? copy.route.sendAround(formatClock(e.sendAt)) : copy.route.sendNow}</Text>
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{e.text}</Text>
          </View>
          <View style={styles.actions}>
            <SmallButton
              title={copiedId === e.id ? copy.route.copied : copy.route.copyButton}
              onPress={() => copyText(e.id, e.text)}
            />
            <SmallButton title={copy.route.shareButton} onPress={() => Share.share({ message: e.text })} />
          </View>
        </View>
      ))}
      <View style={styles.footerActions}>
        <SmallButton
          title={copiedId === 'all' ? copy.route.copied : copy.route.copyAllButton}
          onPress={() => copyText('all', excusesAsSchedule(excuses))}
        />
        <SmallButton title="🔀 Different excuses" onPress={onShuffle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safety: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.accent,
    padding: space.md,
    marginBottom: space.md,
  },
  safetyText: { ...type.small, fontWeight: '700', color: colors.ink },
  bubbleRow: { marginBottom: space.md },
  when: { ...type.label, fontSize: 11, color: colors.inkMuted, marginBottom: space.xs },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
    backgroundColor: '#2F7BF6',
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleText: { fontSize: 16, lineHeight: 21, color: '#FFFFFF', fontWeight: '500' },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  footerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
