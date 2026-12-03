import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { getMiCalendario } from '@/features/talleres/api/talleresApi';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { CalendarioInstructor } from '@/features/instructor/screens/CalendarioInstructor';
import { CalendarioComite } from '@/features/comite/screens/CalendarioComite';

const fmt = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

export default function Calendario() {
  const { session } = useAuth();
  if (session?.rol === 'instructor') return <CalendarioInstructor />;
  if (session?.rol === 'comite') return <CalendarioComite />;
  if (session?.rol !== 'estudiante') return <SoloEstudiantes />;
  return <CalendarioEstudiante />;
}

function CalendarioEstudiante() {
  const { data, error, loading, reload } = useAsync(getMiCalendario);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => {}} />}>
      <Text style={s.title}>Calendario de entrenamientos</Text>
      {(data ?? []).length === 0 && <Text style={s.empty}>No hay sesiones programadas.</Text>}
      {(data ?? []).map((x) => (
        <Card key={x.id} style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.date}>{fmt(x.fecha)}</Text>
            <Text style={s.sub}>
              {x.taller} · {x.horaInicio && x.horaFin ? `${x.horaInicio} – ${x.horaFin}` : 'Horario por definir'}
            </Text>
          </View>
          {x.asistio === null ? (
            <Ionicons name="time-outline" size={26} color={colors.textMuted} />
          ) : x.asistio ? (
            <Ionicons name="checkmark-circle" size={28} color={colors.primary} />
          ) : (
            <Ionicons name="close-circle" size={28} color={colors.danger} />
          )}
        </Card>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.primary },
  empty: { color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 16, fontWeight: '800', color: colors.text, textTransform: 'capitalize' },
  sub: { color: colors.textMuted, marginTop: 2 },
});
