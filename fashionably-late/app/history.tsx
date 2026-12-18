import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SmallButton } from '../components/ui';
import { copy, presetById } from '../content/copy';
import { clearHistory, loadHistory, type HistoryEntry } from '../lib/storage';
import { formatDay } from '../lib/time';
import { card, colors, space, type } from '../theme/tokens';

export default function HistoryScreen() {
  const [items, setItems] = useState<HistoryEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory().then(setItems);
    }, []),
  );

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(i) => i.id}
      ListEmptyComponent={<Text style={styles.empty}>{copy.history.empty}</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.emoji}>{presetById(item.presetId).emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.eventName}</Text>
            <Text style={styles.sub} numberOfLines={1}>
              {item.destinationName} · {formatDay(new Date(item.createdAt))}
            </Text>
          </View>
          <Text style={styles.late}>{copy.history.late(item.minutesLate)}</Text>
        </View>
      )}
      ListFooterComponent={
        items.length > 0 ? (
          <View style={{ alignItems: 'center', marginTop: space.md }}>
            <SmallButton
              title={copy.history.clear}
              onPress={async () => {
                await clearHistory();
                setItems([]);
              }}
            />
          </View>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: space.lg },
  empty: { ...type.body, color: colors.inkMuted, fontStyle: 'italic', textAlign: 'center', marginTop: space.xl },
  row: { ...card, flexDirection: 'row', alignItems: 'center', padding: space.md, marginBottom: space.md, gap: space.md },
  emoji: { fontSize: 30 },
  title: { ...type.h2, color: colors.ink },
  sub: { ...type.small, color: colors.inkMuted },
  late: { ...type.body, fontWeight: '900', color: colors.accent },
});
