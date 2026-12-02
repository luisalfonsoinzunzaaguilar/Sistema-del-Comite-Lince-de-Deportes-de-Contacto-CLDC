import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BackLink } from '@/shared/components/BackLink';
import { Card } from '@/shared/components/Card';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { Segmented } from '@/shared/components/Segmented';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import {
  bajaAlumno,
  eliminarSesion,
  getAlumnos,
  getInstructorResumen,
  getSesiones,
} from '../api/instructorApi';
import { fmtFecha, fmtHoras, hoyISO, mensajeError, rango } from '../format';
import type { AlumnoInstructor, HorasAlumno, SesionInstructor } from '../types';

type Tab = 'sesiones' | 'alumnos';

export function TallerInstructorDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const idTaller = Number(id);

  const resumen = useAsync(getInstructorResumen);
  const sesiones = useAsync(() => getSesiones(idTaller), [idTaller]);
  const alumnos = useAsync(() => getAlumnos(idTaller), [idTaller]);

  const [tab, setTab] = useState<Tab>('sesiones');
  const [menu, setMenu] = useState(false);

  const reloadAll = () => {
    void resumen.reload();
    void sesiones.reload();
    void alumnos.reload();
  };
  useFocusReload(reloadAll);

  if (resumen.loading && !resumen.data) return <Loading />;
  if (resumen.error && !resumen.data) return <ErrorState message={resumen.error} onRetry={resumen.reload} />;
  if (!resumen.data) return null;

  const taller = resumen.data.talleres.find((t) => t.idTaller === idTaller);
  if (!taller) {
    return (
      <Screen>
        <Text style={s.notFound}>Taller no encontrado</Text>
        <BackLink label="Mis talleres" />
      </Screen>
    );
  }

  return (
    <>
      <Screen
        onRefresh={reloadAll}
        refreshing={sesiones.loading || alumnos.loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Mis talleres" />
            <Text style={s.title}>{taller.nombre}</Text>
            <Text style={s.subtitle}>
              {taller.alumnos === 1 ? '1 alumno inscrito' : `${taller.alumnos} alumnos inscritos`}
            </Text>
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: 'sesiones', label: 'Sesiones' },
                { value: 'alumnos', label: 'Alumnos' },
              ]}
            />
          </View>
        }
      >
        {tab === 'sesiones' ? (
          <SesionesTab idTaller={idTaller} state={sesiones} />
        ) : (
          <AlumnosTab idTaller={idTaller} state={alumnos} />
        )}
        <FlowerDivider />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

type State<T> = { data: T | null; error: string | null; loading: boolean; reload: () => void | Promise<void> };

// ---------------------------------------------------------------- Sesiones

function SesionesTab({ idTaller, state }: { idTaller: number; state: State<SesionInstructor[]> }) {
  const { data, error, loading, reload } = state;

  if (loading && !data) return <Text style={s.muted}>Cargando sesiones…</Text>;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const hoy = hoyISO();
  // Próximas primero (la más cercana arriba), luego las pasadas (la más reciente arriba)
  const lista = [...(data ?? [])].sort((a, b) => {
    const fa = a.fecha >= hoy;
    const fb = b.fecha >= hoy;
    if (fa !== fb) return fa ? -1 : 1;
    return fa ? a.fecha.localeCompare(b.fecha) : b.fecha.localeCompare(a.fecha);
  });

  const nueva = () => router.push({ pathname: '/talleres/sesion-form', params: { idTaller: String(idTaller) } } as Href);

  const editar = (x: SesionInstructor) =>
    router.push({
      pathname: '/talleres/sesion-form',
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
      <Pressable style={s.primaryBtn} onPress={nueva}>
        <Ionicons name="add" size={20} color="#FFFFFF" />
        <Text style={s.primaryBtnText}>Nueva sesión</Text>
      </Pressable>

      {lista.length === 0 && <Text style={s.muted}>No hay sesiones programadas en el periodo actual.</Text>}

      {lista.map((x) => (
        <Card key={x.idSesion} style={s.sesion}>
          <Pressable
            style={s.sesionMain}
            onPress={() => router.push(`/talleres/asistencia/${x.idSesion}` as Href)}
          >
            <Text style={s.date}>{fmtFecha(x.fecha)}</Text>
            <Text style={s.sub}>{rango(x.horaInicio, x.horaFin)}</Text>
            <Text style={s.sub}>
              {x.fecha > hoyISO() ? 'Por realizarse' : `Asistieron ${x.asistentes} de ${x.inscritos}`}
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
    </>
  );
}

// ----------------------------------------------------------------- Alumnos

function AlumnosTab({ idTaller, state }: { idTaller: number; state: State<AlumnoInstructor[]> }) {
  const { data, error, loading, reload } = state;
  const [abierto, setAbierto] = useState<number | null>(null);

  if (loading && !data) return <Text style={s.muted}>Cargando alumnos…</Text>;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const alta = () => router.push({ pathname: '/talleres/alta-alumno', params: { idTaller: String(idTaller) } } as Href);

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

  return (
    <>
      <Pressable style={s.primaryBtn} onPress={alta}>
        <Ionicons name="person-add-outline" size={20} color="#FFFFFF" />
        <Text style={s.primaryBtnText}>Alta de alumno</Text>
      </Pressable>

      {(data ?? []).length === 0 && <Text style={s.muted}>No hay alumnos inscritos en este taller.</Text>}

      {(data ?? []).map((a) => {
        const open = abierto === a.idEstudiante;
        return (
          <Card key={a.idEstudiante} style={{ gap: 12 }}>
            <Pressable style={s.alumnoHead} onPress={() => setAbierto(open ? null : a.idEstudiante)}>
              <View style={{ flex: 1 }}>
                <Text style={s.alumnoName}>{a.nombre}</Text>
                <Text style={s.sub}>
                  {a.matricula} · {a.semestre}
                </Text>
              </View>
              <View style={s.chip}>
                <Text style={s.chipText}>{fmtHoras(a.horasSemestre.pendientes)} por emitir</Text>
              </View>
              <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.primary} />
            </Pressable>

            {open && (
              <>
                <HorasBlock titulo="Este semestre" h={a.horasSemestre} />
                <HorasBlock titulo="Histórico en el taller" h={a.horasHistorico} />
                <Pressable style={s.dangerBtn} onPress={() => baja(a)}>
                  <Ionicons name="person-remove-outline" size={18} color={colors.danger} />
                  <Text style={s.dangerBtnText}>Dar de baja</Text>
                </Pressable>
              </>
            )}
          </Card>
        );
      })}
    </>
  );
}

function HorasBlock({ titulo, h }: { titulo: string; h: HorasAlumno }) {
  return (
    <View style={s.horas}>
      <Text style={s.horasTitle}>{titulo}</Text>
      <View style={s.horasRow}>
        <Stat label="Acumuladas" value={fmtHoras(h.acumuladas)} />
        <Stat label="Emitidas" value={fmtHoras(h.emitidas)} />
        <Stat label="Por emitir" value={fmtHoras(h.pendientes)} />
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
  title: { fontSize: 26, fontWeight: '900', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 15, marginBottom: 12 },
  notFound: { color: colors.primary, fontSize: 20, fontWeight: '800' },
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
