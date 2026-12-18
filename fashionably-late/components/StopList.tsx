import { StyleSheet, Text, View } from 'react-native';
import { copy, STOP_LABELS } from '../content/copy';
import { formatClock, formatDuration } from '../lib/time';
import type { PlanResult } from '../lib/types';
import { colors, space, type } from '../theme/tokens';

export function StopList({ plan, destinationName }: { plan: PlanResult; destinationName: string }) {
  if (plan.stops.length === 0) {
    return <Text style={styles.empty}>{copy.route.noStops}</Text>;
  }
  return (
    <View>
      {plan.stops.map((s, i) => {
        const meta = STOP_LABELS[s.poi.category];
        return (
          <View key={s.poi.id} style={styles.row}>
            <View style={styles.rail}>
              <View style={styles.dot}>
                <Text style={styles.dotText}>{i + 1}</Text>
              </View>
              <View style={styles.line} />
            </View>
            <View style={styles.body}>
              <Text style={styles.drive}>🚗 {formatDuration(s.driveMinFromPrev)}</Text>
              <Text style={styles.name}>
                {meta.emoji} {s.poi.name}
              </Text>
              <Text style={styles.meta}>
                {meta.label} · {formatClock(s.arriveAt)} · {s.dwellMin} min
              </Text>
              <Text style={styles.reason}>{meta.reason}</Text>
            </View>
          </View>
        );
      })}
      <View style={styles.row}>
        <View style={styles.rail}>
          <View style={[styles.dot, styles.finalDot]}>
            <Text style={styles.dotText}>🏁</Text>
          </View>
        </View>
        <View style={styles.body}>
          <Text style={styles.drive}>🚗 {formatDuration(plan.finalLegDriveMin)}</Text>
          <Text style={styles.name}>{destinationName}</Text>
          <Text style={styles.meta}>
            {copy.route.finalLeg} · {formatClock(plan.arrival)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { ...type.body, color: colors.inkMuted, fontStyle: 'italic' },
  row: { flexDirection: 'row' },
  rail: { width: 40, alignItems: 'center' },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    borderWidth: 2.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  finalDot: { backgroundColor: colors.ink },
  dotText: { color: colors.accentInk, fontWeight: '900', fontSize: 14 },
  line: { flex: 1, width: 3, backgroundColor: colors.line, marginTop: 2 },
  body: { flex: 1, paddingLeft: space.sm, paddingBottom: space.md },
  drive: { ...type.small, color: colors.inkMuted, marginBottom: 2 },
  name: { ...type.h2, color: colors.ink },
  meta: { ...type.small, fontWeight: '700', color: colors.ink, marginTop: 2 },
  reason: { ...type.small, color: colors.inkMuted, fontStyle: 'italic', marginTop: 2 },
});
