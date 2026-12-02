import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/shared/constants/theme';
import type { TallerInscrito } from '@/features/talleres/types';
import { Card } from './Card';

export function TallerCard({
  taller,
  onDetail,
}: {
  taller: TallerInscrito | null;
  onDetail?: () => void;
}) {
  return (
    <Pressable
      onPress={onDetail}
      disabled={!taller}
      style={({ pressed }) => [
        s.wrapper,
        pressed && taller && s.pressed,
      ]}
    >
      <Card style={s.row}>
        <View style={s.avatar}>
          <Ionicons
            name="shield-half-outline"
            size={34}
            color="#FFFFFF"
          />
        </View>

        <View style={s.info}>
          <Text style={s.name}>
            {taller?.nombre ?? 'Sin taller'}
          </Text>

          <Text style={s.sub}>
            {taller
              ? (taller.instructor ?? 'Instructor por asignar')
              : 'Aún no estás inscrito'}
          </Text>
        </View>

        {taller && (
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
    fontSize: 21,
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
