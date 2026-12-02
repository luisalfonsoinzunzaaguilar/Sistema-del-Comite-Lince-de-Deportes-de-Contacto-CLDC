import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BackLink } from '@/shared/components/BackLink';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { getAsistencia, getSesiones, marcarAsistencia } from '../api/instructorApi';
import { fmtFecha, hoyISO, mensajeError, rango } from '../format';

export function AsistenciaScreen() {
  const { idSesion } = useLocalSearchParams<{ idSesion: string }>();
  const id = Number(idSesion);

  const sesiones = useAsync(() => getSesiones());
  const lista = useAsync(() => getAsistencia(id), [id]);

  // Cambios aún no confirmados por la API (marcado optimista)
  const [local, setLocal] = useState<Record<number, boolean>>({});
  const [menu, setMenu] = useState(false);

  if ((sesiones.loading && !sesiones.data) || (lista.loading && !lista.data)) return <Loading />;
  if (lista.error && !lista.data) return <ErrorState message={lista.error} onRetry={lista.reload} />;
  if (sesiones.error && !sesiones.data) return <ErrorState message={sesiones.error} onRetry={sesiones.reload} />;

  const sesion = sesiones.data?.find((x) => x.idSesion === id);
  const alumnos = lista.data ?? [];
  const futura = !!sesion && sesion.fecha > hoyISO();

  const asistio = (idEstudiante: number, base: boolean) => local[idEstudiante] ?? base;
  const total = alumnos.filter((a) => asistio(a.idEstudiante, a.asistio)).length;

  const toggle = async (idEstudiante: number, actual: boolean) => {
    if (futura) {
      Alert.alert('Sesión futura', 'La asistencia se registra el día de la sesión o después.');
      return;
    }
    setLocal((p) => ({ ...p, [idEstudiante]: !actual }));
    try {
      await marcarAsistencia(id, idEstudiante, !actual);
    } catch (e) {
      setLocal((p) => ({ ...p, [idEstudiante]: actual }));
      Alert.alert('No se pudo guardar', mensajeError(e));
    }
  };

  return (
    <>
      <Screen
        onRefresh={async () => {
          setLocal({});
          await lista.reload();
          await sesiones.reload();
        }}
        refreshing={lista.loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={s.title}>Lista de asistencia</Text>
            {sesion && (
              <Text style={s.subtitle}>
                {sesion.taller} · {fmtFecha(sesion.fecha)} · {rango(sesion.horaInicio, sesion.horaFin)}
              </Text>
            )}
            <Text style={s.count}>
              {total} de {alumnos.length} asistieron
            </Text>
          </View>
        }
      >
        {alumnos.length === 0 && <Text style={s.muted}>No había alumnos inscritos en esa fecha.</Text>}

        {alumnos.map((a) => {
          const presente = asistio(a.idEstudiante, a.asistio);
          return (
            <Pressable key={a.idEstudiante} onPress={() => void toggle(a.idEstudiante, presente)}>
              <Card style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{a.nombre}</Text>
                  <Text style={s.sub}>{a.matricula}</Text>
                </View>
                {presente ? (
                  <Ionicons name="checkmark-circle" size={30} color={colors.primary} />
                ) : (
                  <Ionicons name="ellipse-outline" size={30} color={colors.textMuted} />
                )}
              </Card>
            </Pressable>
          );
        })}
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2, textTransform: 'capitalize' },
  count: { color: colors.text, fontWeight: '700', marginVertical: 12 },
  muted: { color: colors.textMuted, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
});
