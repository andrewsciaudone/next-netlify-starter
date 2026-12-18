import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy, STOP_LABELS, type Preset } from '../content/copy';
import { formatDuration } from '../lib/time';
import type { StopCategory } from '../lib/types';
import { colors } from '../theme/tokens';

/**
 * 9:16 card for Stories / TikTok. Laid out in a fixed 360×640 box and
 * captured at 1080×1920 by react-native-view-shot, so it looks the same on every phone.
 */
export const RECAP_W = 360;
export const RECAP_H = 640;

export type RecapCardRef = ComponentRef<typeof View>;

export function RecapCard({
  ref,
  avoidedMin,
  preset,
  eventName,
  destinationName,
  stopCategories,
}: {
  ref?: Ref<RecapCardRef>;
  avoidedMin: number;
  preset: Preset;
  eventName: string;
  destinationName: string;
  stopCategories: StopCategory[];
}) {
  const late = avoidedMin > 0;
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.brand}>FASHIONABLY{'\n'}LATE</Text>
        <Text style={styles.emoji}>{preset.emoji}</Text>
      </View>

      <View>
        {late ? (
          <>
            <Text style={styles.kicker}>{copy.recap.avoided}</Text>
            <Text style={styles.hero} adjustsFontSizeToFit numberOfLines={2}>
              {formatDuration(avoidedMin)}
            </Text>
            <Text style={styles.kicker}>{copy.recap.of}</Text>
            <Text style={styles.target}>{preset.avoidedTarget}.</Text>
          </>
        ) : (
          <Text style={styles.target}>{copy.recap.onTime}</Text>
        )}
      </View>

      <View>
        <Text style={styles.metaLabel}>{eventName.toUpperCase()}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          📍 {destinationName}
        </Text>
        {stopCategories.length > 0 && (
          <>
            <Text style={styles.meta}>{copy.recap.stopsLine(stopCategories.length)}:</Text>
            <Text style={styles.stops}>{stopCategories.map((c) => STOP_LABELS[c].emoji).join('  ')}</Text>
          </>
        )}
        <Text style={styles.footer}>{copy.recap.footer}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: RECAP_W,
    height: RECAP_H,
    backgroundColor: colors.accent,
    padding: 28,
    justifyContent: 'space-between',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  brand: { fontSize: 18, lineHeight: 18, fontWeight: '900', color: colors.ink, letterSpacing: 1 },
  emoji: { fontSize: 44 },
  kicker: { fontSize: 22, fontWeight: '800', color: colors.ink },
  hero: { fontSize: 76, lineHeight: 78, fontWeight: '900', color: colors.bg, letterSpacing: -3, marginVertical: 4 },
  target: { fontSize: 30, lineHeight: 34, fontWeight: '900', color: colors.ink, letterSpacing: -0.5 },
  metaLabel: { fontSize: 12, fontWeight: '900', color: colors.ink, letterSpacing: 2, marginBottom: 6 },
  meta: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  stops: { fontSize: 26, marginBottom: 14 },
  footer: { fontSize: 12, fontWeight: '700', color: colors.ink, opacity: 0.7 },
});
