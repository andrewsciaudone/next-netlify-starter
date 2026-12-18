import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatClock, formatDay } from '../lib/time';
import { colors, radius, space, type } from '../theme/tokens';

/**
 * iOS: inline compact date+time picker. Android: tap to open date, then time dialogs.
 * `nowLabel` (optional) shows a "Now" toggle; value null means "now".
 */
export function DateTimeField({
  value,
  onChange,
  nowLabel,
}: {
  value: Date | null;
  onChange: (d: Date | null) => void;
  nowLabel?: string;
}) {
  const shown = value ?? new Date();

  const openAndroid = () => {
    DateTimePickerAndroid.open({
      value: shown,
      mode: 'date',
      onChange: (e, date) => {
        if (e.type !== 'set' || !date) return;
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          onChange: (e2, time) => {
            if (e2.type === 'set' && time) onChange(time);
          },
        });
      },
    });
  };

  return (
    <View style={styles.row}>
      {nowLabel !== undefined && (
        <Pressable
          onPress={() => onChange(value ? null : new Date())}
          style={[styles.nowPill, value === null && styles.nowPillOn]}
          accessibilityRole="switch"
          accessibilityState={{ checked: value === null }}
        >
          <Text style={[styles.nowText, value === null && styles.nowTextOn]}>{nowLabel}</Text>
        </Pressable>
      )}
      {(value !== null || nowLabel === undefined) &&
        (Platform.OS === 'ios' ? (
          <DateTimePicker
            value={shown}
            mode="datetime"
            display="compact"
            accentColor={colors.accent}
            onChange={(_, d) => d && onChange(d)}
          />
        ) : (
          <Pressable onPress={openAndroid} style={styles.androidButton}>
            <Text style={styles.androidText}>
              {formatDay(shown)} · {formatClock(shown)}
            </Text>
          </Pressable>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  nowPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  nowPillOn: { backgroundColor: colors.ink },
  nowText: { fontSize: 15, fontWeight: '800', color: colors.ink },
  nowTextOn: { color: colors.bg },
  androidButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  androidText: { ...type.body, fontWeight: '800', color: colors.ink },
});
