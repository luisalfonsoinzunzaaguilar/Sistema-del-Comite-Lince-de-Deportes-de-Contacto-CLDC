import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';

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
import { TalleresInstructor } from '@/features/instructor/screens/TalleresInstructor';
import { PanelComite } from '@/features/comite/screens/PanelComite';

export default function Talleres() {
  const { session } = useAuth();

  if (session?.rol === 'instructor') {
    return <TalleresInstructor />;
  }

  if (session?.rol === 'comite') {
    return <PanelComite />;
  }

  if (session?.rol !== 'estudiante') {
    return <SoloEstudiantes />;
  }

  return <TalleresEstudiante />;
}

function TalleresEstudiante() {
  const { data, error, loading, reload } = useAsync(getMiResumen);
  const [menu, setMenu] = useState(false);

  if (loading && !data) return <Loading />;

  if (error && !data) {
    return <ErrorState message={error} onRetry={reload} />;
  }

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
          data.talleres.map((t) => (
            <TallerCard
              key={t.idTaller}
              taller={t}
              onDetail={() =>
                router.push(`/talleres/${t.idTaller}`)
              }
            />
          ))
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
