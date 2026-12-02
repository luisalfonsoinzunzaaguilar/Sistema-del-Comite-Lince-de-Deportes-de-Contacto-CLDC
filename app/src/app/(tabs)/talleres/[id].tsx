import { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { getMiResumen } from '@/features/talleres/api/talleresApi';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { HoursSection } from '@/shared/components/HoursSection';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { TallerInstructorDetalle } from '@/features/instructor/screens/TallerInstructorDetalle';

export default function TallerDetalle() {
  const { session } = useAuth();

  if (session?.rol === 'instructor') {
    return <TallerInstructorDetalle />;
  }

  if (session?.rol !== 'estudiante') {
    return <SoloEstudiantes />;
  }

  return <TallerDetalleEstudiante />;
}

function TallerDetalleEstudiante() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { signOut } = useAuth();
  const { data, error, loading, reload } = useAsync(getMiResumen);
  const [menu, setMenu] = useState(false);

  if (loading && !data) return <Loading />;

  if (error && !data) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  if (!data) return null;

  const taller = data.talleres.find(
    (t) => t.idTaller === Number(id)
  );

  if (!taller) {
    return (
      <Screen>
        <Text style={s.notFound}>Taller no encontrado</Text>

        <Pressable onPress={() => router.back()}>
          <Text style={s.backText}>Volver a talleres</Text>
        </Pressable>
      </Screen>
    );
  }

  return (
    <>
      <Screen
        onRefresh={reload}
        refreshing={loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />

            <Pressable style={s.back} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={20} color={colors.primary} />
              <Text style={s.backLabel}>Mis talleres</Text>
            </Pressable>

            <Text style={s.hello}>
              Hola, <Text style={s.name}>Miembro</Text>
            </Text>
          </View>
        }
      >
        {/* Información del taller */}
        <View style={s.tallerCard}>
          <View style={s.avatar}>
            <Ionicons
              name="shield-half-outline"
              size={42}
              color="#FFFFFF"
            />
          </View>

          <View style={s.separator} />

          <View style={s.tallerInfo}>
            <Text style={s.tallerName}>{taller.nombre}</Text>

            <Text style={s.tallerInstructor}>
              {taller.instructor ?? 'Instructor por asignar'}
            </Text>
          </View>

          <View style={s.tallerArrow}>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Horas del semestre */}
        <HoursSection
          title="Este Semestre"
          icon="calendar-outline"
          horas={data.semestre}
        />

        {/* Horas históricas */}
        <HoursSection
          title="Asistencias Históricas"
          icon="time-outline"
          horas={data.historico}
        />

        <FlowerDivider />
      </Screen>

      <Modal
        transparent
        visible={menu}
        animationType="fade"
        onRequestClose={() => setMenu(false)}
      >
        <Pressable
          style={s.backdrop}
          onPress={() => setMenu(false)}
        >
          <View style={s.sheet}>
            <Pressable
              onPress={() => {
                setMenu(false);
                void signOut();
              }}
            >
              <Text style={s.menuItem}>Cerrar sesión</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  backLabel: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  hello: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 14,
  },
  name: {
    fontWeight: '500',
  },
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
  separator: {
    width: 3,
    height: 62,
    backgroundColor: '#DDBBCB',
    borderRadius: 2,
  },
  tallerInfo: {
    flex: 1,
    gap: 2,
  },
  tallerName: {
    fontSize: 21,
    fontWeight: '900',
    color: colors.primary,
  },
  tallerInstructor: {
    fontSize: 15,
    color: '#858087',
  },
  tallerArrow: {
    paddingRight: 3,
  },
  notFound: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  backText: {
    color: colors.primary,
    fontWeight: '700',
    marginTop: 12,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(59,18,38,0.35)',
    justifyContent: 'flex-start',
  },
  sheet: {
    marginTop: 90,
    marginHorizontal: 16,
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    minWidth: 200,
  },
  menuItem: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
});
