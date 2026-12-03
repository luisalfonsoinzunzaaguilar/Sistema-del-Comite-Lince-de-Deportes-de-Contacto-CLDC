import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/shared/constants/theme';
import { useAuth } from '@/shared/hooks/useAuth';

const ROL: Record<string, string> = { estudiante: 'Estudiante', instructor: 'Instructor', comite: 'Comité' };

/** Las pantallas de Talleres y Calendario son la vista del estudiante; el instructor y el comité tienen las suyas. Esta pantalla queda como respaldo para cualquier otro rol. */
export function SoloEstudiantes() {
  const { session, signOut } = useAuth();
  return (
    <View style={s.center}>
      <Text style={s.title}>Vista no disponible</Text>
      <Text style={s.msg}>
        Esta versión de la app solo incluye las vistas de estudiante, instructor y comité. Entraste como{' '}
        {ROL[session?.rol ?? ''] ?? session?.rol}.
      </Text>
      <Pressable onPress={() => void signOut()} style={s.btn}>
        <Text style={s.btnText}>Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: colors.background },
  title: { color: colors.primary, fontSize: 20, fontWeight: '800' },
  msg: { color: colors.text, textAlign: 'center', fontSize: 15 },
  btn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 999 },
  btnText: { color: '#fff', fontWeight: '700' },
});
