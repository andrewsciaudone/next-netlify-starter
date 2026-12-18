import { StyleSheet, TextInput, View } from 'react-native';
import { copy, PRESETS, presetById, type PresetId } from '../content/copy';
import { colors, radius, space, type } from '../theme/tokens';
import { Chip, Narrator } from './ui';

export function PresetPicker({
  value,
  onChange,
  customName,
  onCustomNameChange,
}: {
  value: PresetId;
  onChange: (id: PresetId) => void;
  customName: string;
  onCustomNameChange: (s: string) => void;
}) {
  return (
    <View>
      <View style={styles.wrap}>
        {PRESETS.map((p) => (
          <Chip key={p.id} label={`${p.emoji} ${p.label}`} selected={p.id === value} onPress={() => onChange(p.id)} />
        ))}
      </View>
      {value === 'custom' && (
        <TextInput
          style={styles.input}
          value={customName}
          onChangeText={onCustomNameChange}
          placeholder={copy.home.customNamePlaceholder}
          placeholderTextColor={colors.inkMuted}
        />
      )}
      <Narrator>{presetById(value).narrator}</Narrator>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  input: {
    ...type.body,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    color: colors.ink,
    marginTop: space.xs,
  },
});
