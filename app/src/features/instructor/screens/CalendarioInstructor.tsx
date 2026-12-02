import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { getSesiones } from '../api/instructorApi';
import { fmtFecha, hoyISO, rango } from '../format';
import type { SesionInstructor } from '../types';

export function CalendarioInstructor() {
  const { data, error, loading, reload } = useAsync(() => getSesiones());
  useFocusReload(reload);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const hoy = hoyISO();
  const todas = data ?? [];
  const proximas = todas.filter((x) => x.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const anteriores = todas.filter((x) => x.fecha < hoy).sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => {}} />}>
      <Text style={s.title}>Calendario de entrenamientos</Text>
      {todas.length === 0 && <Text style={s.empty}>No hay sesiones programadas.</Text>}

      {proximas.length > 0 && <Text style={s.section}>Próximas</Text>}
      {proximas.map((x) => (
        <Fila key={x.idSesion} x={x} />
      ))}

      {anteriores.length > 0 && <Text style={s.section}>Anteriores</Text>}
      {anteriores.map((x) => (
        <Fila key={x.idSesion} x={x} />
      ))}
    </Screen>
  );
}

function Fila({ x }: { x: SesionInstructor }) {
  const futura = x.fecha > hoyISO();
  return (
    <Pressable onPress={() => router.push(`/talleres/asistencia/${x.idSesion}` as Href)}>
      <Card style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.date}>{fmtFecha(x.fecha)}</Text>
          <Text style={s.sub}>
            {x.taller} · {rango(x.horaInicio, x.horaFin)}
          </Text>
          {!futura && (
            <Text style={s.sub}>
              Asistieron {x.asistentes} de {x.inscritos}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.primary} />
      </Card>
    </Pressable>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.primary },
  section: { fontSize: 15, fontWeight: '800', color: colors.textMuted, marginTop: 4 },
  empty: { color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 16, fontWeight: '800', color: colors.text, textTransform: 'capitalize' },
  sub: { color: colors.textMuted, marginTop: 2, fontSize: 13 },
});
