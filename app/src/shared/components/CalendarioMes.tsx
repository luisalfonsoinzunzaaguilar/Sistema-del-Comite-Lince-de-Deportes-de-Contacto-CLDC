import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/shared/components/Card';
import { colors } from '@/shared/constants/theme';

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const pad = (n: number) => String(n).padStart(2, '0');

interface Props {
  anio: number;
  mes: number; // 1-12
  hoy: string; // yyyy-MM-dd
  seleccionado: string | null;
  diasConSesion: Set<string>;
  cargando: boolean;
  onMes: (delta: -1 | 1) => void;
  onSelect: (iso: string) => void;
}

/** Cuadrícula de un mes (semana de lunes a domingo). Los días con sesiones llevan un punto. */
export function CalendarioMes({ anio, mes, hoy, seleccionado, diasConSesion, cargando, onMes, onSelect }: Props) {
  const diasMes = new Date(anio, mes, 0).getDate();
  const huecos = (new Date(anio, mes - 1, 1).getDay() + 6) % 7; // lunes = 0
  const celdas: (number | null)[] = [...Array<null>(huecos).fill(null), ...Array.from({ length: diasMes }, (_, i) => i + 1)];
  while (celdas.length % 7 !== 0) celdas.push(null);

  const filas: (number | null)[][] = [];
  for (let i = 0; i < celdas.length; i += 7) filas.push(celdas.slice(i, i + 7));

  return (
    <Card style={{ gap: 8 }}>
      <View style={s.nav}>
        <Pressable onPress={() => onMes(-1)} hitSlop={12} accessibilityLabel="Mes anterior">
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
        </Pressable>
        <Text style={s.mes}>
          {MESES[mes - 1]} {anio}
        </Text>
        <Pressable onPress={() => onMes(1)} hitSlop={12} accessibilityLabel="Mes siguiente">
          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </Pressable>
      </View>

      <View style={s.fila}>
        {DIAS.map((d, i) => (
          <Text key={i} style={s.dow}>
            {d}
          </Text>
        ))}
      </View>

      {filas.map((fila, i) => (
        <View key={i} style={s.fila}>
          {fila.map((d, j) => {
            if (d === null) return <View key={j} style={s.celda} />;
            const iso = `${anio}-${pad(mes)}-${pad(d)}`;
            const activo = iso === seleccionado;
            const esHoy = iso === hoy;
            const conSesion = !cargando && diasConSesion.has(iso);
            return (
              <Pressable key={j} style={s.celda} onPress={() => onSelect(iso)}>
                <View style={[s.dia, esHoy && s.hoy, activo && s.activo]}>
                  <Text style={[s.num, activo && s.numActivo]}>{d}</Text>
                </View>
                <View style={[s.punto, conSesion && (activo ? s.puntoActivo : s.puntoOn)]} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </Card>
  );
}

const s = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  mes: { fontSize: 18, fontWeight: '900', color: colors.primary, textTransform: 'capitalize' },
  fila: { flexDirection: 'row' },
  dow: { flex: 1, textAlign: 'center', color: colors.textMuted, fontWeight: '800', fontSize: 12 },
  celda: { flex: 1, alignItems: 'center', paddingVertical: 2, minHeight: 46 },
  dia: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  hoy: { borderWidth: 2, borderColor: colors.primary },
  activo: { backgroundColor: colors.primary },
  num: { color: colors.text, fontWeight: '700', fontSize: 15 },
  numActivo: { color: '#FFFFFF' },
  punto: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  puntoOn: { backgroundColor: colors.primary },
  puntoActivo: { backgroundColor: colors.primaryDark },
});
