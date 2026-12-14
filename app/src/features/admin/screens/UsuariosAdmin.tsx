import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SelectField } from '@/shared/components/SelectField';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { getUsuarios } from '../api/adminApi';
import { ROL_LABEL, ROLES_OPCIONES } from '../format';

const TODOS = 'todos';
const FILTROS = [{ value: TODOS, label: 'Todos los roles' }, ...ROLES_OPCIONES];

/** Pestaña "Usuarios": cuentas de acceso con búsqueda y filtro por rol. */
export function UsuariosAdmin() {
  const { data, error, loading, reload } = useAsync(getUsuarios);
  const [q, setQ] = useState('');
  const [rol, setRol] = useState<string>(TODOS);
  const [menu, setMenu] = useState(false);
  useFocusReload(reload);

  const lista = useMemo(() => {
    const txt = q.trim().toLowerCase();
    return (data ?? []).filter(
      (u) =>
        (rol === TODOS || u.rol === rol) &&
        (!txt || u.login.toLowerCase().includes(txt) || (u.nombre ?? '').toLowerCase().includes(txt)),
    );
  }, [data, q, rol]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Text style={s.title}>Usuarios</Text>

        <Pressable style={s.btn} onPress={() => router.push('/admin-usuario' as Href)}>
          <Ionicons name="person-add-outline" size={20} color="#FFFFFF" />
          <Text style={s.btnText}>Nuevo usuario</Text>
        </Pressable>

        <TextInput
          style={s.input}
          value={q}
          onChangeText={setQ}
          placeholder="Buscar por login o nombre"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <SelectField label="Rol" options={FILTROS} value={rol} onChange={setRol} />

        {lista.length === 0 && <Text style={s.muted}>No hay usuarios que coincidan.</Text>}

        {lista.map((u) => (
          <Pressable
            key={u.idUsuario}
            onPress={() => router.push({ pathname: '/admin-usuario', params: { id: String(u.idUsuario) } } as Href)}
          >
            <Card style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={s.login} numberOfLines={1}>{u.login}</Text>
                {u.nombre && <Text style={s.sub} numberOfLines={1}>{u.nombre}</Text>}
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <View style={s.chip}>
                  <Text style={s.chipText}>{ROL_LABEL[u.rol] ?? u.rol}</Text>
                </View>
                {!u.activo && <Text style={s.inactivo}>Inactivo</Text>}
              </View>
            </Card>
          </Pressable>
        ))}
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 13 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  input: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text,
  },
  muted: { color: colors.textMuted, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  login: { fontSize: 17, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, marginTop: 2 },
  chip: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
  chipText: { color: colors.primary, fontWeight: '700', fontSize: 12 },
  inactivo: { color: colors.danger, fontSize: 12, fontWeight: '700' },
});
