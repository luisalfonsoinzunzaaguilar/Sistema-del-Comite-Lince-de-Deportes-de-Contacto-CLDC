import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/shared/components/Card';
import { colors } from '@/shared/constants/theme';
import type { Barra } from '../types';

/** Gráfica de barras horizontales: etiqueta arriba y, dentro de la barra, el número. */
export function BarrasHorizontales({ titulo, datos }: { titulo: string; datos: Barra[] }) {
  const max = Math.max(...datos.map((d) => d.cantidad), 1);

  return (
    <Card style={{ gap: 12 }}>
      <Text style={s.title}>{titulo}</Text>
      {datos.length === 0 && <Text style={s.empty}>Sin miembros en este periodo.</Text>}
      {datos.map((d) => (
        <View key={d.etiqueta} style={{ gap: 4 }}>
          <Text style={s.label}>{d.etiqueta}</Text>
          <View style={s.track}>
            <View style={[s.fill, { width: `${(d.cantidad / max) * 100}%` }]}>
              <Text style={s.num}>{d.cantidad}</Text>
            </View>
          </View>
        </View>
      ))}
    </Card>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '900', color: colors.primary },
  empty: { color: colors.textMuted },
  label: { color: colors.text, fontWeight: '700', fontSize: 14 },
  track: { backgroundColor: colors.primarySoft, borderRadius: 8, height: 28, overflow: 'hidden' },
  fill: {
    minWidth: 34, // para que el número quepa dentro aunque la cantidad sea pequeña
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  num: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },
});
