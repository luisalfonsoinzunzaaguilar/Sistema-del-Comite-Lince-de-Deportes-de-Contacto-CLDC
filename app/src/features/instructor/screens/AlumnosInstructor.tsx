import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { useTallerSeleccionado } from '@/shared/hooks/useTallerSeleccionado';
import {
  bajaAlumno,
  emitirHorasAlumno,
  emitirHorasTodos,
  getAlumnos,
  getInstructorResumen,
} from '../api/instructorApi';
import { EncabezadoTaller } from '../components/EncabezadoTaller';
import { fmtHoras, mensajeError } from '../format';
import type { AlumnoInstructor, HorasAlumno, ResultadoEmitir } from '../types';

/** Pestaña "Alumnos": inscritos del taller elegido, sus horas por emitir / emitidas y las altas y bajas. */
export function AlumnosInstructor() {
  const { seleccion } = useTallerSeleccionado();
  const idTaller = seleccion?.id ?? 0;

  const resumen = useAsync(getInstructorResumen);
  const alumnos = useAsync(() => getAlumnos(idTaller), [idTaller]);
  const [abierto, setAbierto] = useState<number | null>(null);
  const [emitiendo, setEmitiendo] = useState(false);
  const [menu, setMenu] = useState(false);

  const reloadAll = () => {
    void resumen.reload();
    void alumnos.reload();
  };
  useFocusReload(reloadAll);

  if (!seleccion || seleccion.id === null) return <Redirect href={'/seleccion-taller' as Href} />;
  if (resumen.loading && !resumen.data) return <Loading />;
  if (resumen.error && !resumen.data) return <ErrorState message={resumen.error} onRetry={resumen.reload} />;
  if (!resumen.data) return null;

  const taller = resumen.data.talleres.find((t) => t.idTaller === idTaller);
  if (!taller) return <ErrorState message="Taller no encontrado" onRetry={() => router.navigate('/seleccion-taller' as Href)} />;

  const { data, error, loading, reload } = alumnos;
  const lista = data ?? [];
  const hayPendientes = lista.some((a) => a.horasHistorico.pendientes > 0);

  const altaExistente = () =>
    router.push({ pathname: '/alta-alumno', params: { idTaller: String(idTaller) } } as Href);
  const crearNuevo = () => router.push({ pathname: '/nuevo-alumno', params: { idTaller: String(idTaller) } } as Href);

  const baja = (a: AlumnoInstructor) =>
    Alert.alert('Dar de baja', `¿Dar de baja a ${a.nombre} de este taller? Su historial de horas se conserva.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Dar de baja',
        style: 'destructive',
        onPress: async () => {
          try {
            await bajaAlumno(idTaller, a.idEstudiante);
            setAbierto(null);
            await reload();
          } catch (e) {
            Alert.alert('No se pudo dar de baja', mensajeError(e));
          }
        },
      },
    ]);

  // Pasa las horas pendientes a emitidas (de un alumno o de todos) y recarga las cifras
  const emitir = (titulo: string, mensaje: string, accion: () => Promise<ResultadoEmitir>) =>
    Alert.alert(titulo, mensaje, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Emitir',
        onPress: async () => {
          setEmitiendo(true);
          try {
            const r = await accion();
            await reload();
            Alert.alert(
              'Horas emitidas',
              r.horasEmitidas > 0
                ? `Se pasaron ${fmtHoras(r.horasEmitidas)} a emitidas (${r.alumnos === 1 ? '1 alumno' : `${r.alumnos} alumnos`}).`
                : 'No había horas pendientes por emitir.',
            );
          } catch (e) {
            Alert.alert('No se pudieron emitir las horas', mensajeError(e));
          } finally {
            setEmitiendo(false);
          }
        },
      },
    ]);

  const emitirAlumno = (a: AlumnoInstructor) =>
    emitir(
      'Pasar a emitidas',
      `Se pasarán ${fmtHoras(a.horasHistorico.pendientes)} por emitir de ${a.nombre} a horas emitidas. ¿Continuar?`,
      () => emitirHorasAlumno(idTaller, a.idEstudiante),
    );

  const emitirTodos = () =>
    emitir(
      'Pasar a emitidas',
      'Se pasarán a emitidas las horas por emitir de todos los alumnos inscritos en este taller. ¿Continuar?',
      () => emitirHorasTodos(idTaller),
    );

  return (
    <>
      <Screen
        onRefresh={reloadAll}
        refreshing={alumnos.loading}
        header={
          <EncabezadoTaller
            nombre={taller.nombre}
            subtitulo={lista.length === 1 ? '1 alumno inscrito' : `${lista.length || taller.alumnos} alumnos inscritos`}
            onMenu={() => setMenu(true)}
          />
        }
      >
        <Pressable style={s.primaryBtn} onPress={altaExistente}>
          <Ionicons name="person-add-outline" size={20} color="#FFFFFF" />
          <Text style={s.primaryBtnText}>Alta de alumno existente</Text>
        </Pressable>

        <Pressable style={s.primaryBtn} onPress={crearNuevo}>
          <Ionicons name="person-circle-outline" size={20} color="#FFFFFF" />
          <Text style={s.primaryBtnText}>Crear nuevo alumno</Text>
        </Pressable>

        {hayPendientes && (
          <Pressable style={[s.outlineBtn, emitiendo && s.disabled]} onPress={emitirTodos} disabled={emitiendo}>
            <Ionicons name="checkmark-done-outline" size={20} color={colors.primary} />
            <Text style={s.outlineBtnText}>Pasar a emitidas las horas de todos</Text>
          </Pressable>
        )}

        {loading && !data && <Text style={s.muted}>Cargando alumnos…</Text>}
        {error && !data && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && lista.length === 0 && <Text style={s.muted}>No hay alumnos inscritos en este taller.</Text>}

        {lista.map((a) => {
          const open = abierto === a.idEstudiante;
          return (
            <Card key={a.idEstudiante} style={{ gap: 12 }}>
              <Pressable style={s.alumnoHead} onPress={() => setAbierto(open ? null : a.idEstudiante)}>
                <View style={{ flex: 1 }}>
                  <Text style={s.alumnoName}>{a.nombre}</Text>
                  <Text style={s.sub}>
                    {a.matricula} · {a.carrera} · {a.semestre}
                  </Text>
                </View>
                <View style={s.chip}>
                  <Text style={s.chipText}>{fmtHoras(a.horasHistorico.pendientes)} por emitir</Text>
                </View>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.primary} />
              </Pressable>

              {open && (
                <>
                  <HorasBlock titulo="Este semestre" h={a.horasSemestre} />
                  <HorasBlock titulo="Histórico en el taller" h={a.horasHistorico} />

                  <Pressable
                    style={[s.outlineBtn, (emitiendo || a.horasHistorico.pendientes <= 0) && s.disabled]}
                    onPress={() => emitirAlumno(a)}
                    disabled={emitiendo || a.horasHistorico.pendientes <= 0}
                  >
                    <Ionicons name="checkmark-done-outline" size={18} color={colors.primary} />
                    <Text style={s.outlineBtnText}>Pasar pendientes a emitidas</Text>
                  </Pressable>

                  <Pressable style={s.dangerBtn} onPress={() => baja(a)}>
                    <Ionicons name="person-remove-outline" size={18} color={colors.danger} />
                    <Text style={s.dangerBtnText}>Dar de baja</Text>
                  </Pressable>
                </>
              )}
            </Card>
          );
        })}

        <FlowerDivider />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function HorasBlock({ titulo, h }: { titulo: string; h: HorasAlumno }) {
  return (
    <View style={s.horas}>
      <Text style={s.horasTitle}>{titulo}</Text>
      <View style={s.horasRow}>
        <Stat label="Por emitir" value={fmtHoras(h.pendientes)} />
        <Stat label="Emitidas" value={fmtHoras(h.emitidas)} />
      </View>
    </View>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={s.stat}>
    <Text style={s.statLabel}>{label}</Text>
    <Text style={s.statValue}>{value}</Text>
  </View>
);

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
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  outlineBtnText: { color: colors.primary, fontWeight: '800' },
  disabled: { opacity: 0.4 },
  sub: { color: colors.textMuted, marginTop: 2, fontSize: 13 },
  alumnoHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  alumnoName: { fontSize: 16, fontWeight: '800', color: colors.text },
  chip: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  chipText: { color: colors.primary, fontWeight: '700', fontSize: 11 },
  horas: { gap: 6 },
  horasTitle: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  horasRow: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 8,
    backgroundColor: '#FFFCFD',
  },
  statLabel: { color: colors.textMuted, fontWeight: '700', fontSize: 11 },
  statValue: { color: '#32172B', fontWeight: '900', fontSize: 17, marginTop: 2 },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.pill,
    paddingVertical: 10,
  },
  dangerBtnText: { color: colors.danger, fontWeight: '800' },
});
