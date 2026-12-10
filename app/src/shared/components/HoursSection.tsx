import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/shared/constants/theme';
import type { Horas } from '@/features/talleres/types';
import { fmtHoras } from '@/features/instructor/format';
import { Card } from './Card';

interface Props {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  horas: Horas;
  onDetail?: () => void;
  detailLabel?: string;
}

export function HoursSection({
  title,
  icon,
  horas,
  onDetail,
  detailLabel = 'Ver detalle',
}: Props) {
  return (
    <Card style={s.container}>
      <View style={s.header}>
        <View style={s.titleRow}>
          <Ionicons name={icon} size={27} color="#FFFFFF" />
          <Text style={s.title}>{title}</Text>
        </View>

        {onDetail && (
          <Pressable onPress={onDetail}>
            <Text style={s.link}>{detailLabel} ›</Text>
          </Pressable>
        )}
      </View>

      <View style={s.body}>
        <View style={[s.box, s.big]}>
          <Ionicons
            name="time-outline"
            size={42}
            color={colors.primary}
          />

          <View style={s.bigText}>
            <Text style={s.label}>Pendientes de registrar</Text>
            <Text style={s.value}>{fmtHoras(horas.pendientesRegistrar)}</Text>
          </View>
        </View>

        <View style={s.col}>
          <View style={s.box}>
            <Ionicons
              name="hourglass-outline"
              size={32}
              color={colors.primary}
            />

            <View style={s.info}>
              <Text style={s.labelSm}>Acumuladas</Text>
              <Text style={s.valueSm}>{fmtHoras(horas.acumuladas)}</Text>
            </View>
          </View>

          <View style={s.box}>
            <Ionicons
              name="clipboard-outline"
              size={32}
              color={colors.primary}
            />

            <View style={s.info}>
              <Text style={s.labelSm}>Registradas</Text>
              <Text style={s.valueSm}>{fmtHoras(horas.registradas)}</Text>
            </View>
          </View>
        </View>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  container: {
    padding: 0,
    overflow: 'hidden',
    borderRadius: radius.lg,
    gap: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9DDE3',
  },
  header: {
    minHeight: 48,
    paddingHorizontal: 14,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  link: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  body: {
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  col: {
    flex: 1,
    gap: 8,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFCFD',
  },
  big: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 138,
  },
  bigText: {
    flex: 1,
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
  },
  label: {
    color: '#858087',
    fontWeight: '700',
    fontSize: 14,
  },
  value: {
    color: '#32172B',
    fontWeight: '900',
    fontSize: 30,
  },
  labelSm: {
    color: '#858087',
    fontWeight: '700',
    fontSize: 12,
  },
  valueSm: {
    color: '#32172B',
    fontWeight: '900',
    fontSize: 23,
  },
});
