import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { card, colors, radius, space, type } from '../theme/tokens';

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Narrator({ children }: { children: ReactNode }) {
  return <Text style={styles.narrator}>{children}</Text>;
}

export function BigButton({
  title,
  onPress,
  loading,
  disabled,
  variant = 'accent',
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'accent' | 'dark' | 'ghost';
}) {
  const bg = variant === 'accent' ? colors.accent : variant === 'dark' ? colors.dark : colors.surface;
  const fg = variant === 'ghost' ? colors.ink : colors.accentInk;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.bigButton,
        { backgroundColor: bg, opacity: disabled ? 0.5 : 1 },
        pressed && { transform: [{ translateY: 3 }], shadowOffset: { width: 0, height: 1 } },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.bigButtonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export function SmallButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.smallButton} hitSlop={8}>
      <Text style={styles.smallButtonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { ...type.label, color: colors.inkMuted, marginBottom: space.sm },
  card: { ...card, padding: space.md },
  narrator: { ...type.small, color: colors.inkMuted, fontStyle: 'italic', marginTop: space.sm },
  bigButton: {
    minHeight: 64,
    borderRadius: radius.lg,
    borderWidth: 2.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    shadowColor: colors.line,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  bigButtonText: { fontSize: 21, fontWeight: '900', letterSpacing: -0.3 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    marginRight: space.sm,
    marginBottom: space.sm,
  },
  chipSelected: { backgroundColor: colors.ink },
  chipText: { fontSize: 15, fontWeight: '700', color: colors.ink },
  chipTextSelected: { color: colors.bg },
  smallButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  smallButtonText: { fontSize: 13, fontWeight: '800', color: colors.ink },
});
