import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getMiCalendario } from '@/features/talleres/api/talleresApi';
import { CalendarioSesiones } from '@/shared/components/CalendarioSesiones';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { CalendarioInstructor } from '@/features/instructor/screens/CalendarioInstructor';
import { CalendarioComite } from '@/features/comite/screens/CalendarioComite';

export default function Calendario() {
  const { session } = useAuth();
  if (session?.rol === 'instructor') return <CalendarioInstructor />;
  if (session?.rol === 'comite') return <CalendarioComite />;
  if (session?.rol !== 'estudiante') return <SoloEstudiantes />;
  return <CalendarioEstudiante />;
}

function CalendarioEstudiante() {
  const { data, error, loading, reload } = useAsync(getMiCalendario);
  const [menu, setMenu] = useState(false);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Text style={s.title}>Calendario de entrenamientos</Text>
        <CalendarioSesiones
          sesiones={data ?? []}
          keyOf={(x) => x.id}
          renderSesion={(x) => (
            <Card style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={s.date}>{x.taller}</Text>
                <Text style={s.sub}>{x.horaInicio && x.horaFin ? `${x.horaInicio} – ${x.horaFin}` : 'Horario por definir'}</Text>
              </View>
              {x.asistio === null ? (
                <Ionicons name="time-outline" size={26} color={colors.textMuted} />
              ) : x.asistio ? (
                <Ionicons name="checkmark-circle" size={28} color={colors.primary} />
              ) : (
                <Ionicons name="close-circle" size={28} color={colors.danger} />
              )}
            </Card>
          )}
        />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 17, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, marginTop: 2 },
});
