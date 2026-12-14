import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { getAdminResumen } from '../api/adminApi';
import { ROL_LABEL } from '../format';
import type { Rol } from '@/shared/types/api';

/** Pestaña "Inicio" del administrador: totales del sistema y accesos rápidos. */
export function InicioAdmin() {
  const { data, error, loading, reload } = useAsync(getAdminResumen);
  const [menu, setMenu] = useState(false);
  useFocusReload(reload);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <>
      <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Text style={s.title}>Administración</Text>

        <Card style={{ gap: 10 }}>
          <Text style={s.cardTitle}>Cuentas de acceso</Text>
          <Text style={s.big}>
            {data.usuariosActivos}
            <Text style={s.bigMuted}> activas de {data.usuariosTotal}</Text>
          </Text>
          {data.porRol.map((r) => (
            <Row key={r.rol} k={ROL_LABEL[r.rol as Rol] ?? r.rol} v={`${r.activos} / ${r.total}`} />
          ))}
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={s.cardTitle}>Registros</Text>
          <Row k="Estudiantes" v={String(data.registros.estudiantes)} />
          <Row k="Instructores" v={String(data.registros.instructores)} />
          <Row k="Talleres" v={String(data.registros.talleres)} />
          <Row k="Carreras" v={String(data.registros.carreras)} />
        </Card>

        <Pressable style={s.btn} onPress={() => router.push('/admin-usuario' as Href)}>
          <Ionicons name="person-add-outline" size={20} color="#FFFFFF" />
          <Text style={s.btnText}>Nuevo usuario</Text>
        </Pressable>
        <Pressable style={s.outline} onPress={() => router.navigate('/catalogos' as Href)}>
          <Ionicons name="library-outline" size={20} color={colors.primary} />
          <Text style={s.outlineText}>Administrar catálogos</Text>
        </Pressable>
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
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
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  cardTitle: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  big: { fontSize: 32, fontWeight: '900', color: colors.primary },
  bigMuted: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  k: { color: colors.textMuted },
  v: { color: colors.text, fontWeight: '700' },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 13 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  outline: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.primary, borderRadius: radius.pill, paddingVertical: 11 },
  outlineText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
});
