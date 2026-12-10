import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/shared/components/Card';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { View } from 'react-native';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { useTallerSeleccionado } from '@/shared/hooks/useTallerSeleccionado';
import { eliminarSesion, getInstructorResumen, getSesiones } from '../api/instructorApi';
import { EncabezadoTaller } from '../components/EncabezadoTaller';
import { fmtFecha, hoyISO, mensajeError, rango } from '../format';
import type { SesionInstructor } from '../types';

/** Pestaña "Sesiones": las sesiones del taller elegido (nueva, editar, eliminar y pasar lista). */
export function SesionesInstructor() {
  const { seleccion } = useTallerSeleccionado();
  const idTaller = seleccion?.id ?? 0;

  const resumen = useAsync(getInstructorResumen);
  const sesiones = useAsync(() => getSesiones(idTaller), [idTaller]);
  const [menu, setMenu] = useState(false);

  const reloadAll = () => {
    void resumen.reload();
    void sesiones.reload();
  };
  useFocusReload(reloadAll);

  if (!seleccion || seleccion.id === null) return <Redirect href={'/seleccion-taller' as Href} />;
  if (resumen.loading && !resumen.data) return <Loading />;
  if (resumen.error && !resumen.data) return <ErrorState message={resumen.error} onRetry={resumen.reload} />;
  if (!resumen.data) return null;

  const taller = resumen.data.talleres.find((t) => t.idTaller === idTaller);
  if (!taller) return <ErrorState message="Taller no encontrado" onRetry={() => router.navigate('/seleccion-taller' as Href)} />;

  const { data, error, loading, reload } = sesiones;

  const hoy = hoyISO();
  // Próximas primero (la más cercana arriba), luego las pasadas (la más reciente arriba)
  const lista = [...(data ?? [])].sort((a, b) => {
    const fa = a.fecha >= hoy;
    const fb = b.fecha >= hoy;
    if (fa !== fb) return fa ? -1 : 1;
    return fa ? a.fecha.localeCompare(b.fecha) : b.fecha.localeCompare(a.fecha);
  });

  const nueva = () => router.push({ pathname: '/sesion-form', params: { idTaller: String(idTaller) } } as Href);

  const editar = (x: SesionInstructor) =>
    router.push({
      pathname: '/sesion-form',
      params: {
        idTaller: String(idTaller),
        idSesion: String(x.idSesion),
        fecha: x.fecha,
        horario: x.idHorarioTaller ? String(x.idHorarioTaller) : '',
        inicio: x.horaInicio ?? '',
        fin: x.horaFin ?? '',
        instructor: x.idInstructor ? String(x.idInstructor) : '',
      },
    } as Href);

  const eliminar = (x: SesionInstructor) =>
    Alert.alert('Eliminar sesión', `¿Eliminar la sesión del ${fmtFecha(x.fecha)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminarSesion(x.idSesion);
            await reload();
          } catch (e) {
            Alert.alert('No se pudo eliminar', mensajeError(e));
          }
        },
      },
    ]);

  return (
    <>
      <Screen
        onRefresh={reloadAll}
        refreshing={sesiones.loading}
        header={
          <EncabezadoTaller
            nombre={taller.nombre}
            subtitulo={taller.alumnos === 1 ? '1 alumno inscrito' : `${taller.alumnos} alumnos inscritos`}
            onMenu={() => setMenu(true)}
          />
        }
      >
        <Pressable style={s.primaryBtn} onPress={nueva}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={s.primaryBtnText}>Nueva sesión</Text>
        </Pressable>

        {loading && !data && <Text style={s.muted}>Cargando sesiones…</Text>}
        {error && !data && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && lista.length === 0 && (
          <Text style={s.muted}>No hay sesiones programadas en el periodo actual.</Text>
        )}

        {lista.map((x) => (
          <Card key={x.idSesion} style={s.sesion}>
            <Pressable style={s.sesionMain} onPress={() => router.push(`/asistencia/${x.idSesion}` as Href)}>
              <Text style={s.date}>{fmtFecha(x.fecha)}</Text>
              <Text style={s.sub}>{rango(x.horaInicio, x.horaFin)}</Text>
              <Text style={s.sub}>
                {x.fecha > hoy ? 'Por realizarse' : `Asistieron ${x.asistentes} de ${x.inscritos}`}
                {x.instructor ? ` · ${x.instructor}` : ''}
              </Text>
            </Pressable>
            <View style={s.actions}>
              <Pressable onPress={() => editar(x)} hitSlop={8} accessibilityLabel="Editar sesión">
                <Ionicons name="create-outline" size={24} color={colors.primary} />
              </Pressable>
              <Pressable onPress={() => eliminar(x)} hitSlop={8} accessibilityLabel="Eliminar sesión">
                <Ionicons name="trash-outline" size={24} color={colors.danger} />
              </Pressable>
            </View>
          </Card>
        ))}

        <FlowerDivider />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  muted: { color: colors.textMuted, fontSize: 15 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  sesion: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  sesionMain: { flex: 1 },
  date: { fontSize: 16, fontWeight: '800', color: colors.text, textTransform: 'capitalize' },
  sub: { color: colors.textMuted, marginTop: 2, fontSize: 13 },
  actions: { gap: 14, alignItems: 'center' },
});
