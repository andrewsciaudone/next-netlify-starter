import Slider from '@react-native-community/slider';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LATENESS_MAX, LATENESS_MIN, LATENESS_STOPS, latenessStopFor } from '../content/copy';
import { formatDuration } from '../lib/time';
import { colors, space, type } from '../theme/tokens';
import { Narrator } from './ui';

export function LatenessSlider({ value, onChange }: { value: number; onChange: (m: number) => void }) {
  const stop = latenessStopFor(value);
  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.big}>{formatDuration(value)}</Text>
        <Text style={styles.stopLabel}>“{stop.label}”</Text>
      </View>
      <Slider
        minimumValue={LATENESS_MIN}
        maximumValue={LATENESS_MAX}
        step={5}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.ink}
        thumbTintColor={colors.accent}
        accessibilityLabel="Minutes late"
      />
      <View style={styles.ticks}>
        {LATENESS_STOPS.map((s) => {
          const active = s.min === stop.min;
          return (
            <Pressable key={s.min} onPress={() => onChange(s.min)} style={styles.tick} hitSlop={6}>
              <Text style={[styles.tickMin, active && styles.active]}>{s.min === 90 ? '90+' : s.min}</Text>
              <Text style={[styles.tickLabel, active && styles.active]} numberOfLines={2}>
                {s.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Narrator>{stop.narrator}</Narrator>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: space.xs },
  big: { ...type.stat, color: colors.ink },
  stopLabel: { ...type.h2, color: colors.accent, flexShrink: 1, textAlign: 'right' },
  ticks: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs },
  tick: { flex: 1, alignItems: 'center', paddingHorizontal: 2 },
  tickMin: { fontSize: 15, fontWeight: '900', color: colors.inkMuted },
  tickLabel: { fontSize: 11, fontWeight: '700', color: colors.inkMuted, textAlign: 'center' },
  active: { color: colors.ink },
});
