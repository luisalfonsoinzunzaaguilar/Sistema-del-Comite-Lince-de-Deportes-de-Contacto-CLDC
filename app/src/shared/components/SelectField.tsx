import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/shared/constants/theme';

interface Option<T extends string | number> {
  value: T;
  label: string;
}

interface Props<T extends string | number> {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (v: T) => void;
}

/** Selector desplegable: muestra el valor actual y abre una lista para elegir otro. */
export function SelectField<T extends string | number>({ label, options, value, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const actual = options.find((o) => o.value === value);

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={s.field} accessibilityRole="button" accessibilityLabel={label}>
        <View style={{ flex: 1 }}>
          <Text style={s.label}>{label}</Text>
          <Text style={s.value} numberOfLines={1}>
            {actual?.label ?? 'Elegir'}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={20} color={colors.primary} />
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <Text style={s.sheetTitle}>{label}</Text>
            <ScrollView>
              {options.map((o) => {
                const active = o.value === value;
                return (
                  <Pressable
                    key={o.value}
                    onPress={() => {
                      setOpen(false);
                      onChange(o.value);
                    }}
                    style={s.option}
                  >
                    <Text style={[s.optionText, active && s.optionActive]}>{o.label}</Text>
                    {active && <Ionicons name="checkmark" size={20} color={colors.primary} />}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  value: { color: colors.text, fontSize: 16, fontWeight: '800' },
  backdrop: { flex: 1, backgroundColor: 'rgba(59,18,38,0.35)', justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: '#FFFFFF', borderRadius: radius.lg, padding: 18, maxHeight: '70%' },
  sheetTitle: { color: colors.primary, fontWeight: '900', fontSize: 18, marginBottom: 8 },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, gap: 8 },
  optionText: { color: colors.text, fontSize: 16, flexShrink: 1 },
  optionActive: { color: colors.primary, fontWeight: '800' },
});
