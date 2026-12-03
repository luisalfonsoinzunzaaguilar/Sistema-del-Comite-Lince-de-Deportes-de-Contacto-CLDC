import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarioSesiones } from '@/shared/components/CalendarioSesiones';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { getSesiones } from '../api/instructorApi';
import { hoyISO, rango } from '../format';
import type { SesionInstructor } from '../types';

export function CalendarioInstructor() {
  const { data, error, loading, reload } = useAsync(() => getSesiones());
  useFocusReload(reload);
  const [menu, setMenu] = useState(false);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Text style={s.title}>Calendario de entrenamientos</Text>
        <CalendarioSesiones sesiones={data ?? []} keyOf={(x) => x.idSesion} renderSesion={(x) => <Fila x={x} />} />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function Fila({ x }: { x: SesionInstructor }) {
  const futura = x.fecha > hoyISO();
  return (
    <Pressable onPress={() => router.push(`/talleres/asistencia/${x.idSesion}` as Href)}>
      <Card style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.date}>{x.taller}</Text>
          <Text style={s.sub}>{rango(x.horaInicio, x.horaFin)}</Text>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 17, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, marginTop: 2, fontSize: 14 },
});
