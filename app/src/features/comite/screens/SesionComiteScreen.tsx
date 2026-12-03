import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackLink } from '@/shared/components/BackLink';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { fmtFecha, fmtHoras, rango } from '@/features/instructor/format';
import { getSesionDetalle } from '../api/comiteApi';

export function SesionComiteScreen() {
  const { idSesion } = useLocalSearchParams<{ idSesion: string }>();
  const id = Number(idSesion);
  const { data, error, loading, reload } = useAsync(() => getSesionDetalle(id), [id]);
  const [menu, setMenu] = useState(false);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <>
      <Screen
        onRefresh={reload}
        refreshing={loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={s.title}>{data.taller}</Text>
            <Text style={s.subtitle}>{fmtFecha(data.fecha)}</Text>
          </View>
        }
      >
        <Card style={{ gap: 10 }}>
          <Row k="Horario" v={rango(data.horaInicio, data.horaFin)} />
          {data.duracionHoras !== null && <Row k="Duración" v={fmtHoras(data.duracionHoras)} />}
          <Row k="Instructor" v={data.instructor ?? 'Sin registrar'} />
          {data.instructorNumero && <Row k="Teléfono" v={data.instructorNumero} />}
          <Row k="Asistentes" v={String(data.asistentes)} />
        </Card>

        <Text style={s.section}>Alumnos que asistieron ({data.alumnos.length})</Text>
        {data.alumnos.length === 0 && <Text style={s.muted}>Nadie registró asistencia en esta sesión.</Text>}
        {data.alumnos.map((a) => (
          <Card key={a.idEstudiante} style={{ padding: 14 }}>
            <Text style={s.name}>{a.nombre}</Text>
            <Text style={s.sub}>
              {a.matricula} · {a.semestre} · {a.carrera}
            </Text>
          </Card>
        ))}
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <View style={s.row}>
    <Text style={s.k}>{k}</Text>
    <Text style={s.v}>{v}</Text>
  </View>
);

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2, marginBottom: 12, textTransform: 'capitalize' },
  section: { fontSize: 16, fontWeight: '800', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  k: { color: colors.textMuted },
  v: { color: colors.text, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
});
