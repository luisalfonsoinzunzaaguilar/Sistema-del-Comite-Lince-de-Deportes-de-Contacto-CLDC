import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getMiResumen } from '@/features/talleres/api/talleresApi';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { getInstructorResumen } from '@/features/instructor/api/instructorApi';

const ROL: Record<string, string> = { estudiante: 'Estudiante', instructor: 'Instructor', comite: 'Comité' };

export default function Perfil() {
  const { session, signOut } = useAuth();
  const esEstudiante = session?.rol === 'estudiante';
  const esInstructor = session?.rol === 'instructor';
  const [menu, setMenu] = useState(false);

  return (
    <>
      <Screen header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Card style={{ gap: 10 }}>
          {esEstudiante ? (
            <DatosEstudiante />
          ) : esInstructor ? (
            <DatosInstructor />
          ) : (
            <Text style={s.name}>{session?.login}</Text>
          )}
          <Row k="Usuario" v={session?.login ?? '-'} />
          <Row k="Rol" v={ROL[session?.rol ?? ''] ?? session?.rol ?? '-'} />
        </Card>
        <Pressable onPress={() => void signOut()} style={s.btn}>
          <Text style={s.btnText}>Cerrar sesión</Text>
        </Pressable>
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

/** Nombre, matrícula y semestre vienen de GET /api/mi/resumen (el JWT no trae el nombre). */
function DatosEstudiante() {
  const { data } = useAsync(getMiResumen);
  if (!data) return null;
  return (
    <>
      <Text style={s.name}>{data.estudiante.nombre}</Text>
      <Row k="Matrícula" v={data.estudiante.matricula} />
      <Row k="Semestre" v={data.estudiante.semestre} />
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
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  k: { color: colors.textMuted },
  v: { color: colors.text, fontWeight: '700' },
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, padding: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '800' },
});
