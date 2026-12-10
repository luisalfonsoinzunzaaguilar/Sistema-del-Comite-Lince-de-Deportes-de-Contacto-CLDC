import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getMisHoras, getMiResumen } from '@/features/talleres/api/talleresApi';
import { fmtFechaLarga } from '@/features/instructor/format';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { HoursSection } from '@/shared/components/HoursSection';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { useTallerSeleccionado } from '@/shared/hooks/useTallerSeleccionado';

export default function Horas() {
  const { session } = useAuth();
  if (session?.rol !== 'estudiante') return <SoloEstudiantes />;
  return <HorasEstudiante />;
}

/** Horas del taller elegido (o de todos juntos si se eligió "Comite Lince de Deportes de Contacto"). */
function HorasEstudiante() {
  const { seleccion } = useTallerSeleccionado();
  const idTaller = seleccion?.id ?? null;

  const resumen = useAsync(getMiResumen);
  const horas = useAsync(() => getMisHoras(idTaller), [idTaller]);
  const [menu, setMenu] = useState(false);

  if (!seleccion) return <Redirect href={'/seleccion-taller' as Href} />;

  const reload = () => {
    void resumen.reload();
    void horas.reload();
  };

  if ((resumen.loading && !resumen.data) || (horas.loading && !horas.data)) return <Loading />;
  if (resumen.error && !resumen.data) return <ErrorState message={resumen.error} onRetry={reload} />;
  if (horas.error && !horas.data) return <ErrorState message={horas.error} onRetry={reload} />;
  if (!resumen.data || !horas.data) return null;

  const esComite = idTaller === null;
  const taller = resumen.data.talleres.find((t) => t.idTaller === idTaller);

  // Mientras llega la respuesta del nuevo taller, no se muestran las horas del anterior
  const cargando = horas.loading;
  const data = horas.data;

  return (
    <>
      <Screen
        onRefresh={reload}
        refreshing={resumen.loading || horas.loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />

            <Pressable style={s.back} onPress={() => router.navigate('/seleccion-taller' as Href)}>
              <Ionicons name="chevron-back" size={20} color={colors.primary} />
              <Text style={s.backLabel}>Mis talleres</Text>
            </Pressable>
          </View>
        }
      >
        {/* Información del taller */}
        <View style={s.tallerCard}>
          <View style={s.avatar}>
            <Ionicons name={esComite ? 'people-outline' : 'shield-half-outline'} size={42} color="#FFFFFF" />
          </View>

          <View style={s.separator} />

          <View style={s.tallerInfo}>
            <Text style={s.tallerName}>{esComite ? seleccion.nombre : (taller?.nombre ?? seleccion.nombre)}</Text>

            <Text style={s.tallerInstructor}>
              {esComite ? 'Todos mis talleres en conjunto' : (taller?.instructor ?? 'Instructor por asignar')}
            </Text>

            <Text style={s.fecha}>Inscrito desde el {fmtFechaLarga(data.fechaInscripcion)}</Text>
          </View>
        </View>

        <View style={cargando && s.cargando}>
          <HoursSection title="Este Semestre" icon="calendar-outline" horas={data.semestre} />
        </View>

        <View style={cargando && s.cargando}>
          <HoursSection title="Asistencias Históricas" icon="time-outline" horas={data.historico} />
        </View>

        <FlowerDivider />
      </Screen>

      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  backLabel: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  cargando: { opacity: 0.5 },
  tallerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    padding: 10,
    minHeight: 94,
    gap: 12,
    borderWidth: 1,
    borderColor: '#EADDE3',
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: { width: 3, height: 62, backgroundColor: '#DDBBCB', borderRadius: 2 },
  tallerInfo: { flex: 1, gap: 2 },
  tallerName: { fontSize: 20, fontWeight: '900', color: colors.primary },
  tallerInstructor: { fontSize: 15, color: '#858087' },
  fecha: { fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
});
