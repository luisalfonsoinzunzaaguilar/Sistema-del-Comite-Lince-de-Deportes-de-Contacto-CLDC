import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarioMes } from '@/shared/components/CalendarioMes';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { fmtFecha, hoyISO, rango } from '@/features/instructor/format';
import { getSesionesMes } from '../api/comiteApi';

export function CalendarioComite() {
  const hoy = hoyISO();
  const [vista, setVista] = useState({ anio: Number(hoy.slice(0, 4)), mes: Number(hoy.slice(5, 7)) });
  const [dia, setDia] = useState<string | null>(hoy); // por defecto, el día actual
  const [menu, setMenu] = useState(false);

  const { data, error, loading, reload } = useAsync(() => getSesionesMes(vista.anio, vista.mes), [vista.anio, vista.mes]);
  useFocusReload(reload);

  const sesiones = useMemo(() => (loading ? [] : (data ?? [])), [data, loading]);
  const diasConSesion = useMemo(() => new Set(sesiones.map((x) => x.fecha)), [sesiones]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const cambiarMes = (delta: -1 | 1) => {
    const d = new Date(vista.anio, vista.mes - 1 + delta, 1);
    const anio = d.getFullYear();
    const mes = d.getMonth() + 1;
    setVista({ anio, mes });
    // En el mes actual se vuelve a seleccionar hoy; en otro mes, la persona elige el día.
    setDia(anio === Number(hoy.slice(0, 4)) && mes === Number(hoy.slice(5, 7)) ? hoy : null);
  };

  const delDia = dia ? sesiones.filter((x) => x.fecha === dia) : [];

  return (
    <>
      <Screen
        onRefresh={reload}
        refreshing={loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <Text style={s.title}>Calendario</Text>
            <Text style={s.subtitle}>Sesiones realizadas en todos los talleres</Text>
          </View>
        }
      >
        <CalendarioMes
          anio={vista.anio}
          mes={vista.mes}
          hoy={hoy}
          seleccionado={dia}
          diasConSesion={diasConSesion}
          cargando={loading}
          onMes={cambiarMes}
          onSelect={setDia}
        />

        {error && <Text style={s.error}>{error}</Text>}

        {dia ? (
          <>
            <Text style={s.section}>{fmtFecha(dia)}</Text>
            {loading ? (
              <Text style={s.muted}>Cargando…</Text>
            ) : delDia.length === 0 ? (
              <Text style={s.muted}>{dia > hoy ? 'Aún no hay sesiones realizadas este día.' : 'No hubo sesiones este día.'}</Text>
            ) : (
              delDia.map((x) => (
                <Pressable key={x.idSesion} onPress={() => router.push(`/calendario/${x.idSesion}` as Href)}>
                  <Card style={s.row}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.taller}>{x.taller}</Text>
                      <Text style={s.sub}>{rango(x.horaInicio, x.horaFin)}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={22} color={colors.primary} />
                  </Card>
                </Pressable>
              ))
            )}
          </>
        ) : (
          <Text style={s.muted}>Elige un día para ver sus sesiones.</Text>
        )}
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 15, marginBottom: 12 },
  section: { fontSize: 16, fontWeight: '800', color: colors.text, textTransform: 'capitalize' },
  muted: { color: colors.textMuted, fontSize: 15 },
  error: { color: colors.danger },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taller: { fontSize: 17, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, marginTop: 2, fontSize: 14 },
});
