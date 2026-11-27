import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { getMiResumen } from '@/features/talleres/api/talleresApi';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { HoursSection } from '@/shared/components/HoursSection';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { TallerCard } from '@/shared/components/TallerCard';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';

export default function Talleres() {
  const { session } = useAuth();
  if (session?.rol !== 'estudiante') return <SoloEstudiantes />;
  return <TalleresEstudiante />;
}

function TalleresEstudiante() {
  const { signOut } = useAuth();
  const { data, error, loading, reload } = useAsync(getMiResumen);
  const [menu, setMenu] = useState(false);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  const primerNombre = data.estudiante.nombre.trim().split(/\s+/)[0];

  return (
    <>
      <Screen
        onRefresh={reload}
        refreshing={loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <Text style={s.hello}>
              Hola, <Text style={{ fontWeight: '500' }}>{primerNombre}</Text>
            </Text>
          </View>
        }
      >
        {data.talleres.length === 0 ? (
          <TallerCard taller={null} />
        ) : (
          data.talleres.map((t) => <TallerCard key={t.idTaller} taller={t} />)
        )}
        <HoursSection title="Este Semestre" icon="calendar-outline" horas={data.semestre} />
        <HoursSection title="Asistencias Históricas" icon="time-outline" horas={data.historico} detailLabel="Ver historial" />
        <FlowerDivider />
      </Screen>

      <Modal transparent visible={menu} animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={s.backdrop} onPress={() => setMenu(false)}>
          <View style={s.sheet}>
            <Pressable onPress={() => { setMenu(false); void signOut(); }}>
              <Text style={s.menuItem}>Cerrar sesión</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  hello: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(59,18,38,0.35)', justifyContent: 'flex-start' },
  sheet: { marginTop: 90, marginHorizontal: 16, alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 16, padding: 18, minWidth: 200 },
  menuItem: { color: colors.primary, fontWeight: '700', fontSize: 16 },
});
