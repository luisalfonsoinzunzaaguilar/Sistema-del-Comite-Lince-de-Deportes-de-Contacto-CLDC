import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/shared/constants/theme';
import type { Horas } from '@/features/talleres/types';
import { Card } from './Card';

interface Props {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  horas: Horas;
  onDetail?: () => void;
  detailLabel?: string;
}

export function HoursSection({ title, icon, horas, onDetail, detailLabel = 'Ver detalle' }: Props) {
  return (
    <Card style={{ gap: 12 }}>
      <View style={s.header}>
        <View style={s.titleRow}>
          <Ionicons name={icon} size={24} color={colors.primary} />
          <Text style={s.title}>{title}</Text>
        </View>
        <Pressable onPress={onDetail}>
          <Text style={s.link}>{detailLabel} ›</Text>
        </Pressable>
      </View>

      <View style={s.body}>
        <View style={[s.box, s.big]}>
          <Ionicons name="time-outline" size={44} color={colors.primary} />
          <View>
            <Text style={s.label}>Emitidas</Text>
            <Text style={s.value}>{horas.emitidas} h</Text>
          </View>
        </View>

        <View style={s.col}>
          <View style={s.box}>
            <Ionicons name="hourglass-outline" size={30} color={colors.primary} />
            <View>
              <Text style={s.labelSm}>Pendientes</Text>
              <Text style={s.valueSm}>{horas.pendientes} h</Text>
            </View>
          </View>
          <View style={s.box}>
            <Ionicons name="checkbox-outline" size={30} color={colors.primary} />
            <View>
              <Text style={s.labelSm}>Registradas</Text>
              <Text style={s.valueSm}>{horas.registradas} h</Text>
            </View>
          </View>
        </View>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '800', color: colors.primary },
  link: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  body: { flexDirection: 'row', gap: 10 },
  col: { flex: 1, gap: 10 },
  box: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: '#FFFBFD',
  },
  big: { flex: 1.1, flexDirection: 'column', justifyContent: 'center', paddingVertical: 20 },
  label: { color: colors.primary, fontWeight: '700', fontSize: 15, textAlign: 'center' },
  value: { color: colors.primary, fontWeight: '900', fontSize: 34, textAlign: 'center' },
  labelSm: { color: colors.primary, fontWeight: '700', fontSize: 12 },
  valueSm: { color: colors.primary, fontWeight: '900', fontSize: 20 },
});
