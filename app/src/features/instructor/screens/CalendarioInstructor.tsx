import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarioSesiones } from '@/shared/components/CalendarioSesiones';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { useTallerSeleccionado } from '@/shared/hooks/useTallerSeleccionado';
import { getSesiones } from '../api/instructorApi';
import { hoyISO, rango } from '../format';
import type { SesionInstructor } from '../types';

/**
 * Calendario del taller elegido (no de todos los que imparte). Por defecto muestra todas las sesiones del taller;
 * el botón "Solo mis sesiones" alterna ocultar las que imparten otros instructores.
 */
export function CalendarioInstructor() {
  const { seleccion } = useTallerSeleccionado();
  const idTaller = seleccion?.id ?? 0;
  const [soloMias, setSoloMias] = useState(false);
  const { data, error, loading, reload } = useAsync(() => getSesiones(idTaller, soloMias), [idTaller, soloMias]);
  useFocusReload(reload);
  const [menu, setMenu] = useState(false);

  if (!seleccion || seleccion.id === null) return <Redirect href={'/seleccion-taller' as Href} />;
  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Text style={s.title}>Calendario de entrenamientos</Text>
        <Text style={s.taller}>{seleccion.nombre}</Text>

        <Pressable
          style={[s.filtro, soloMias && s.filtroActivo]}
          onPress={() => setSoloMias((v) => !v)}
          accessibilityRole="switch"
          accessibilityState={{ checked: soloMias }}
        >
          <Ionicons name={soloMias ? 'funnel' : 'funnel-outline'} size={16} color={soloMias ? '#FFFFFF' : colors.primary} />
          <Text style={[s.filtroText, soloMias && s.filtroTextActivo]}>Solo mis sesiones</Text>
        </Pressable>

        <CalendarioSesiones
          sesiones={loading ? [] : (data ?? [])}
          keyOf={(x) => x.idSesion}
          renderSesion={(x) => <Fila x={x} />}
        />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function Fila({ x }: { x: SesionInstructor }) {
  const futura = x.fecha > hoyISO();
  return (
    <Pressable onPress={() => router.push(`/asistencia/${x.idSesion}` as Href)}>
      <Card style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.date}>{x.taller}</Text>
          <Text style={s.sub}>{rango(x.horaInicio, x.horaFin)}</Text>
          {x.instructor && <Text style={s.sub}>{x.instructor}</Text>}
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
  taller: { color: colors.textMuted, fontSize: 15, marginTop: -8 },
  filtro: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  filtroActivo: { backgroundColor: colors.primary },
  filtroText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  filtroTextActivo: { color: '#FFFFFF' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 17, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, marginTop: 2, fontSize: 14 },
});
