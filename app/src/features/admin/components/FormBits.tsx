import { StyleSheet, Switch, Text, View } from 'react-native';
import { colors } from '@/shared/constants/theme';

/** Campo con etiqueta, igual que en los formularios del instructor. */
export const Campo = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={{ gap: 4 }}>
    <Text style={f.label}>{label}</Text>
    {children}
  </View>
);

/** Fila con interruptor (Activo / Inactivo). */
export function Interruptor({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={f.switchRow}>
      <Text style={f.switchLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.primarySoft }}
        thumbColor={value ? colors.primary : '#FFFFFF'}
      />
    </View>
  );
}

export const f = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2, marginBottom: 12 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.danger, fontSize: 14 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  switchLabel: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
