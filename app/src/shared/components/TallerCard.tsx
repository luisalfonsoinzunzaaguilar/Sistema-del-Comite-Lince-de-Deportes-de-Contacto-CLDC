import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/shared/constants/theme';
import type { TallerInscrito } from '@/features/talleres/types';
import { Card } from './Card';

export function TallerCard({
  taller,
  onDetail,
  comite = false,
}: {
  taller: TallerInscrito | null;
  onDetail?: () => void;
  /** Tarjeta "Comite Lince de Deportes de Contacto": no es un taller, junta los datos de todos. */
  comite?: boolean;
}) {
  return (
    <Pressable
      onPress={onDetail}
      disabled={!taller && !comite}
      style={({ pressed }) => [
        s.wrapper,
        pressed && (taller || comite) && s.pressed,
      ]}
    >
      <Card style={s.row}>
        <View style={s.avatar}>
          <Ionicons
            name={comite ? 'people-outline' : 'shield-half-outline'}
            size={34}
            color="#FFFFFF"
          />
        </View>

        <View style={s.info}>
          <Text style={s.name}>
            {comite ? 'Comite Lince de Deportes de Contacto' : (taller?.nombre ?? 'Sin taller')}
          </Text>

          <Text style={s.sub}>
            {comite
              ? 'Todos mis talleres en conjunto'
              : taller
                ? (taller.instructor ?? 'Instructor por asignar')
                : 'Aún no estás inscrito'}
          </Text>
        </View>

        {(taller || comite) && (
          <View style={s.pill}>
            <Text style={s.pillText}>Ver detalle</Text>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={colors.primary}
            />
          </View>
        )}
      </Card>
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrapper: {
    borderRadius: radius.lg,
  },
  pressed: {
    opacity: 0.85,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EADDE3',
    borderRadius: radius.lg,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.primary,
  },
  sub: {
    color: '#858087',
    fontSize: 14,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pillText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },
});
