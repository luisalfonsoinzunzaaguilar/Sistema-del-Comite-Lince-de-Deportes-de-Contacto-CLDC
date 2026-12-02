import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BackLink } from '@/shared/components/BackLink';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import {
  crearSesion,
  editarSesion,
  getAlumnos,
  getHorarios,
  getInstructoresHabilitados,
  marcarAsistencia,
} from '../api/instructorApi';
import { fechaValida, hoyISO, horaValida, mensajeError } from '../format';
import type { AlumnoInstructor } from '../types';

interface Params {
  idTaller: string;
  idSesion?: string;
  fecha?: string;
  horario?: string;
  inicio?: string;
  fin?: string;
  instructor?: string;
}

const CUSTOM = 'custom';

export function SesionFormScreen() {
  const p = useLocalSearchParams<Params & Record<string, string>>();
  const idTaller = Number(p.idTaller);
  const idSesion = p.idSesion ? Number(p.idSesion) : null;
  const esNueva = idSesion === null;
  const { session } = useAuth();

  const horarios = useAsync(() => getHorarios(idTaller), [idTaller]);
  const instructores = useAsync(() => getInstructoresHabilitados(idTaller), [idTaller]);
  // Alumnos inscritos, para pasar lista al crear la sesión. Al editar, la asistencia se corrige en su propia pantalla.
  const alumnos = useAsync<AlumnoInstructor[]>(
    () => (esNueva ? getAlumnos(idTaller) : Promise.resolve([])),
    [idTaller, esNueva],
  );

  // La fecha de hoy (en hora de Culiacán) es el valor predeterminado.
  const [fecha, setFecha] = useState(p.fecha || hoyISO());
  const [horario, setHorario] = useState<number | typeof CUSTOM | null>(
    idSesion ? (p.horario ? Number(p.horario) : CUSTOM) : null,
  );
  const [inicio, setInicio] = useState(p.inicio ?? '');
  const [fin, setFin] = useState(p.fin ?? '');
  const [instructor, setInstructor] = useState<number | null>(
    p.instructor ? Number(p.instructor) : session?.idInstructor ?? null,
  );
  const [presentes, setPresentes] = useState<Record<number, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [menu, setMenu] = useState(false);

  if ((horarios.loading && !horarios.data) || (instructores.loading && !instructores.data)) return <Loading />;
  if (horarios.error && !horarios.data) return <ErrorState message={horarios.error} onRetry={horarios.reload} />;
  if (instructores.error && !instructores.data) {
    return <ErrorState message={instructores.error} onRetry={instructores.reload} />;
  }

  const lista = horarios.data ?? [];
  const habilitados = instructores.data ?? [];

  // Solo pueden asistir alumnos ya inscritos en la fecha de la sesión (lo mismo que exige la API).
  const fechaOk = fechaValida(fecha);
  const futura = fechaOk && fecha > hoyISO();
  const elegibles = (alumnos.data ?? []).filter((a) => !fechaOk || a.fechaInscripcion.slice(0, 10) <= fecha);
  const marcados = elegibles.filter((a) => presentes[a.idEstudiante]);
  const todosMarcados = elegibles.length > 0 && marcados.length === elegibles.length;

  const toggle = (idEstudiante: number) => setPresentes((prev) => ({ ...prev, [idEstudiante]: !prev[idEstudiante] }));
  const toggleTodos = () =>
    setPresentes(todosMarcados ? {} : Object.fromEntries(elegibles.map((a) => [a.idEstudiante, true])));

  const guardar = async () => {
    if (!fechaOk) return Alert.alert('Fecha inválida', 'Usa el formato AAAA-MM-DD, por ejemplo 2026-12-03.');
    if (horario === null) return Alert.alert('Falta el horario', 'Elige un horario del taller o "Otro horario".');
    if (horario === CUSTOM) {
      if (!horaValida(inicio) || !horaValida(fin)) {
        return Alert.alert('Hora inválida', 'Usa el formato HH:mm de 24 horas, por ejemplo 18:00.');
      }
      if (fin <= inicio) return Alert.alert('Hora inválida', 'La hora de fin debe ser posterior a la de inicio.');
    }

    const form = {
      fecha,
      idHorarioTaller: horario === CUSTOM ? null : horario,
      horaInicio: horario === CUSTOM ? inicio : null,
      horaFin: horario === CUSTOM ? fin : null,
      idInstructor: instructor,
    };

    setSaving(true);
    try {
      if (!esNueva) {
        await editarSesion(idSesion, form);
        router.back();
        return;
      }

      const creada = await crearSesion(idTaller, form);

      // La asistencia no se puede registrar en sesiones futuras: se pasa lista ese día desde la pantalla de asistencia.
      const aRegistrar = futura ? [] : marcados;
      const resultados = await Promise.allSettled(
        aRegistrar.map((a) => marcarAsistencia(creada.idSesion, a.idEstudiante, true)),
      );
      const fallidos = aRegistrar.filter((_, i) => resultados[i].status === 'rejected');

      if (fallidos.length > 0) {
        // La sesión ya existe: se vuelve atrás (reintentar aquí la duplicaría) y se avisa qué falló.
        Alert.alert(
          'Sesión guardada con avisos',
          `No se pudo registrar la asistencia de: ${fallidos.map((a) => a.nombre).join(', ')}. ` +
            'Puedes corregirla desde la lista de asistencia de la sesión.',
          [{ text: 'Entendido', onPress: () => router.back() }],
        );
        return;
      }
      router.back();
    } catch (e) {
      Alert.alert('No se pudo guardar', mensajeError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Screen
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={s.title}>{idSesion ? 'Editar sesión' : 'Nueva sesión'}</Text>
          </View>
        }
      >
        <View style={s.field}>
          <Text style={s.label}>Fecha</Text>
          <TextInput
            style={s.input}
            value={fecha}
            onChangeText={setFecha}
            placeholder="AAAA-MM-DD"
            keyboardType="numbers-and-punctuation"
            autoCorrect={false}
          />
        </View>

        <View style={s.field}>
          <Text style={s.label}>Horario</Text>
          <View style={s.chips}>
            {lista.map((h) => (
              <Chip
                key={h.idHorarioTaller}
                label={`${h.diaSemana} ${h.horaInicio}–${h.horaFin}`}
                active={horario === h.idHorarioTaller}
                onPress={() => setHorario(h.idHorarioTaller)}
              />
            ))}
            <Chip label="Otro horario" active={horario === CUSTOM} onPress={() => setHorario(CUSTOM)} />
          </View>
          {horario === CUSTOM && (
            <View style={s.timeRow}>
              <TextInput
                style={[s.input, s.time]}
                value={inicio}
                onChangeText={setInicio}
                placeholder="Inicio 18:00"
                keyboardType="numbers-and-punctuation"
              />
              <TextInput
                style={[s.input, s.time]}
                value={fin}
                onChangeText={setFin}
                placeholder="Fin 20:00"
                keyboardType="numbers-and-punctuation"
              />
            </View>
          )}
        </View>

        {habilitados.length > 0 && (
          <View style={s.field}>
            <Text style={s.label}>Instructor de la sesión</Text>
            <View style={s.chips}>
              {habilitados.map((i) => (
                <Chip
                  key={i.idInstructor}
                  label={i.nombre}
                  active={instructor === i.idInstructor}
                  onPress={() => setInstructor(i.idInstructor)}
                />
              ))}
            </View>
          </View>
        )}

        {esNueva && (
          <View style={s.field}>
            <View style={s.attHeader}>
              <Text style={s.label}>
                Asistencia{!futura && elegibles.length > 0 ? ` (${marcados.length} de ${elegibles.length})` : ''}
              </Text>
              {!futura && elegibles.length > 0 && (
                <Pressable onPress={toggleTodos} hitSlop={8}>
                  <Text style={s.link}>{todosMarcados ? 'Quitar todos' : 'Marcar todos'}</Text>
                </Pressable>
              )}
            </View>

            {futura ? (
              <Text style={s.muted}>
                La asistencia se registra el día de la sesión o después, desde la lista de asistencia.
              </Text>
            ) : alumnos.loading && !alumnos.data ? (
              <Text style={s.muted}>Cargando alumnos…</Text>
            ) : alumnos.error && !alumnos.data ? (
              <Pressable onPress={() => void alumnos.reload()}>
                <Text style={s.muted}>
                  No se pudo cargar la lista de alumnos. <Text style={s.link}>Reintentar</Text>
                </Text>
              </Pressable>
            ) : elegibles.length === 0 ? (
              <Text style={s.muted}>No hay alumnos inscritos en el taller en esa fecha.</Text>
            ) : (
              elegibles.map((a) => {
                const presente = !!presentes[a.idEstudiante];
                return (
                  <Pressable key={a.idEstudiante} onPress={() => toggle(a.idEstudiante)}>
                    <Card style={s.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.name}>{a.nombre}</Text>
                        <Text style={s.sub}>{a.matricula}</Text>
                      </View>
                      {presente ? (
                        <Ionicons name="checkmark-circle" size={28} color={colors.primary} />
                      ) : (
                        <Ionicons name="ellipse-outline" size={28} color={colors.textMuted} />
                      )}
                    </Card>
                  </Pressable>
                );
              })
            )}
          </View>
        )}

        <Pressable style={[s.save, saving && { opacity: 0.6 }]} onPress={() => void guardar()} disabled={saving}>
          <Text style={s.saveText}>{saving ? 'Guardando…' : 'Guardar'}</Text>
        </Pressable>
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 12 },
  field: { gap: 8 },
  label: { color: colors.text, fontWeight: '800', fontSize: 14 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  chipTextActive: { color: '#FFFFFF' },
  timeRow: { flexDirection: 'row', gap: 8 },
  time: { flex: 1 },
  attHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  link: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  muted: { color: colors.textMuted, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginBottom: 2 },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  sub: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  save: { backgroundColor: colors.primary, borderRadius: radius.pill, padding: 14, alignItems: 'center', marginTop: 6 },
  saveText: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
});
