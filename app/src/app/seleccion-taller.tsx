import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, type Href } from 'expo-router';

import { getMiResumen } from '@/features/talleres/api/talleresApi';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { TallerCard } from '@/shared/components/TallerCard';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { NOMBRE_COMITE, useTallerSeleccionado } from '@/shared/hooks/useTallerSeleccionado';
import { TalleresInstructor } from '@/features/instructor/screens/TalleresInstructor';

/**
 * Selección de taller de estudiante e instructor. Es una pantalla raíz (fuera de las pestañas), así que no lleva barra
 * inferior; las pestañas aparecen solo al entrar a un taller. El comité usa su Panel, que sí es una pestaña.
 */
export default function SeleccionTaller() {
  const { session } = useAuth();

  if (session?.rol === 'instructor') {
    return <TalleresInstructor />;
  }

  if (session?.rol !== 'estudiante') {
    return <SoloEstudiantes />;
  }

  return <TalleresEstudiante />;
}

function TalleresEstudiante() {
  const { data, error, loading, reload } = useAsync(getMiResumen);
  const [menu, setMenu] = useState(false);
  const { seleccionar } = useTallerSeleccionado();

  if (loading && !data) return <Loading />;

  if (error && !data) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  if (!data) return null;

  const primerNombre = data.estudiante.nombre.trim().split(/\s+/)[0];

  const abrir = (id: number | null, nombre: string) => {
    seleccionar({ id, nombre });
    router.navigate('/horas' as Href);
  };

  return (
    <>
      <Screen
        onRefresh={reload}
        refreshing={loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />

            <Text style={s.hello}>
              Hola, <Text style={s.name}>{primerNombre}</Text>
            </Text>

            <Text style={s.subtitle}>
              Mis talleres
            </Text>
          </View>
        }
      >
        {data.talleres.length === 0 ? (
          <TallerCard taller={null} />
        ) : (
          <>
            {data.talleres.map((t) => (
              <TallerCard key={t.idTaller} taller={t} onDetail={() => abrir(t.idTaller, t.nombre)} />
            ))}
            {/* No es un taller: junta las horas y sesiones de todos mis talleres */}
            <TallerCard taller={null} comite onDetail={() => abrir(null, NOMBRE_COMITE)} />
          </>
        )}

        <FlowerDivider />
      </Screen>

      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  hello: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 4,
  },
  name: {
    fontWeight: '500',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    marginBottom: 12,
  },
});
