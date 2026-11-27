import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/shared/constants/theme';
import type { TallerInscrito } from '@/features/talleres/types';
import { Card } from './Card';

export function TallerCard({ taller, onDetail }: { taller: TallerInscrito | null; onDetail?: () => void }) {
  return (
    <Card style={s.row}>
      <View style={s.avatar}>
        <Ionicons name="shield-half-outline" size={34} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.name}>{taller?.nombre ?? 'Sin taller'}</Text>
        <Text style={s.sub}>{taller ? (taller.instructor ?? 'Instructor por asignar') : 'Aún no estás inscrito'}</Text>
      </View>
      {taller && (
        <Pressable onPress={onDetail} style={s.pill}>
          <Text style={s.pillText}>Ver detalle ›</Text>
        </Pressable>
      )}
    </Card>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft,
  },
  name: { fontSize: 22, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, fontSize: 15 },
  pill: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  pillText: { color: colors.primary, fontWeight: '700', fontSize: 12 },
});
