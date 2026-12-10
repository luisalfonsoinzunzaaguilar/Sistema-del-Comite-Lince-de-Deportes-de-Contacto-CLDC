import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { useOcultarBarra } from '@/shared/hooks/useOcultarBarra';
import { useTallerSeleccionado } from '@/shared/hooks/useTallerSeleccionado';
import { getInstructorResumen } from '../api/instructorApi';

export function TalleresInstructor() {
  const { data, error, loading, reload } = useAsync(getInstructorResumen);
  const [menu, setMenu] = useState(false);
  useFocusReload(reload);
  const { seleccionar } = useTallerSeleccionado();
  useOcultarBarra(); // esta pantalla no lleva barra inferior: el Perfil está en el menú lateral

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  const primerNombre = data.instructor.nombre.trim().split(/\s+/)[0];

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
            <Text style={s.subtitle}>Talleres que impartes</Text>
          </View>
        }
      >
        {data.talleres.length === 0 && (
          <Text style={s.empty}>Aún no tienes talleres habilitados. Pide al comité que te asigne uno.</Text>
        )}

        {data.talleres.map((t) => (
          <Pressable
            key={t.idTaller}
            onPress={() => {
              seleccionar({ id: t.idTaller, nombre: t.nombre });
              router.navigate('/sesiones' as Href);
            }}
            style={({ pressed }) => pressed && s.pressed}
          >
            <Card style={s.row}>
              <View style={s.avatar}>
                <Ionicons name="shield-half-outline" size={34} color="#FFFFFF" />
              </View>
              <View style={s.info}>
                <Text style={s.tallerName}>{t.nombre}</Text>
                <Text style={s.sub}>{t.alumnos === 1 ? '1 alumno inscrito' : `${t.alumnos} alumnos inscritos`}</Text>
              </View>
              <View style={s.pill}>
                <Text style={s.pillText}>Administrar</Text>
                <Ionicons name="chevron-forward" size={17} color={colors.primary} />
              </View>
            </Card>
          </Pressable>
        ))}

        <FlowerDivider />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  hello: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 4 },
  name: { fontWeight: '500' },
  subtitle: { color: colors.textMuted, fontSize: 15, marginBottom: 12 },
  empty: { color: colors.textMuted, fontSize: 15 },
  pressed: { opacity: 0.85 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderWidth: 1, borderColor: '#EADDE3' },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  tallerName: { fontSize: 21, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, fontSize: 14 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pillText: { color: colors.primary, fontWeight: '700', fontSize: 12 },
});
