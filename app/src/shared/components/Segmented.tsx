import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/shared/constants/theme';

interface Props<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={s.row}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[s.item, active && s.itemActive]}>
            <Text style={[s.text, active && s.textActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: radius.pill, padding: 4 },
  item: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: radius.pill },
  itemActive: { backgroundColor: colors.primary },
  text: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  textActive: { color: '#FFFFFF' },
});
