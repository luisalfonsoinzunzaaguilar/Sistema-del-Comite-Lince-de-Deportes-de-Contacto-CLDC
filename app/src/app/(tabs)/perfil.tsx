import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getMiResumen } from '@/features/talleres/api/talleresApi';
import { fmtFechaLarga } from '@/features/instructor/format';
import { BackLink } from '@/shared/components/BackLink';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { getInstructorResumen } from '@/features/instructor/api/instructorApi';

const ROL: Record<string, string> = { estudiante: 'Estudiante', instructor: 'Instructor', comite: 'Comité', administrador: 'Administrador' };

export default function Perfil() {
  const { session, signOut } = useAuth();
  const esEstudiante = session?.rol === 'estudiante';
  const esInstructor = session?.rol === 'instructor';
  const [menu, setMenu] = useState(false);

  return (
    <>
      <Screen
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            {(esEstudiante || esInstructor) && <BackLink label="Volver" />}
          </View>
        }
      >
        <Card style={{ gap: 10 }}>
          {esEstudiante ? (
            <DatosEstudiante login={session?.login ?? '-'} />
          ) : esInstructor ? (
            <>
              <DatosInstructor />
              <Row k="Usuario" v={session?.login ?? '-'} />
              <Row k="Rol" v={ROL[session?.rol ?? ''] ?? session?.rol ?? '-'} />
            </>
          ) : (
            <>
              <Text style={s.name}>{session?.login}</Text>
              <Row k="Usuario" v={session?.login ?? '-'} />
              <Row k="Rol" v={ROL[session?.rol ?? ''] ?? session?.rol ?? '-'} />
            </>
          )}
        </Card>
        <Pressable onPress={() => void signOut()} style={s.btn}>
          <Text style={s.btnText}>Cerrar sesión</Text>
        </Pressable>
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

/**
 * Datos del estudiante (GET /api/mi/resumen): nombre, matrícula, carrera (antes que el semestre), semestre y la
 * fecha de inscripción más antigua entre todas sus inscripciones. No se muestra el rol.
 */
function DatosEstudiante({ login }: { login: string }) {
  const { data } = useAsync(getMiResumen);
  if (!data) return null;
  const e = data.estudiante;
  return (
    <>
      <Text style={s.name}>{e.nombre}</Text>
      <Row k="Matrícula" v={e.matricula} />
      <Row k="Carrera" v={e.carrera} />
      <Row k="Semestre" v={e.semestre} />
      <Row k="Fecha de inscripción" v={e.fechaInscripcion ? fmtFechaLarga(e.fechaInscripcion) : '-'} />
      <Row k="Usuario" v={login} />
    </>
  );
}

/** Nombre y teléfono vienen de GET /api/instructor/resumen. */
function DatosInstructor() {
  const { data } = useAsync(getInstructorResumen);
  if (!data) return null;
  return (
    <>
      <Text style={s.name}>{data.instructor.nombre}</Text>
      {data.instructor.numero && <Row k="Teléfono" v={data.instructor.numero} />}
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
  name: { fontSize: 22, fontWeight: '900', color: colors.primary },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  k: { color: colors.textMuted },
  v: { color: colors.text, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, padding: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '800' },
});
