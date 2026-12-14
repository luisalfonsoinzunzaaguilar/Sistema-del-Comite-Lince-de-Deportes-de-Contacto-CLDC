import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SelectField } from '@/shared/components/SelectField';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { mensajeError } from '@/features/instructor/format';
import { CATALOGOS, LISTA_CATALOGOS, cargarCatalogo, eliminarItem, type Item, type TipoCatalogo } from '../catalogos';

const OPCIONES = LISTA_CATALOGOS.map((c) => ({ value: c.tipo, label: c.titulo }));

/** Pestaña "Catálogos": talleres, carreras, periodos, instructores, estudiantes, horarios y asignaciones. */
export function CatalogosAdmin() {
  const [tipo, setTipo] = useState<TipoCatalogo>('talleres');
  const cat = CATALOGOS[tipo];
  const { data, error, loading, reload } = useAsync(() => cargarCatalogo(tipo), [tipo]);
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  useFocusReload(reload);

  const filas = useMemo(() => {
    // Al cambiar de catálogo, `data` conserva un instante el anterior: no se muestra con las reglas del nuevo
    if (!data || data.tipo !== tipo) return [];
    const txt = q.trim().toLowerCase();
    return data.items
      .map((i) => ({ item: i, titulo: cat.etiqueta(i, data.refs), detalle: cat.detalle?.(i, data.refs) ?? null }))
      .filter((f) => !txt || f.titulo.toLowerCase().includes(txt) || (f.detalle ?? '').toLowerCase().includes(txt));
  }, [data, q, cat, tipo]);

  const nuevo = () => router.push({ pathname: '/admin-catalogo', params: { tipo } } as Href);
  const editar = (i: Item) =>
    router.push({ pathname: '/admin-catalogo', params: { tipo, llave: cat.llave(i) } } as Href);

  const eliminar = (i: Item, titulo: string) =>
    Alert.alert('Eliminar', `¿Eliminar ${cat.singular} "${titulo}"? Si tiene información relacionada, la base de datos no lo permitirá; en ese caso desactívalo.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminarItem(tipo, cat.llave(i));
            await reload();
          } catch (e) {
            Alert.alert('No se pudo eliminar', mensajeError(e));
          }
        },
      },
    ]);

  return (
    <>
      <Screen onRefresh={reload} refreshing={loading} header={<HeaderBar onMenu={() => setMenu(true)} />}>
        <Text style={s.title}>Catálogos</Text>
        <SelectField
          label="Catálogo"
          options={OPCIONES}
          value={tipo}
          onChange={(t) => {
            setTipo(t);
            setQ('');
          }}
        />
        {cat.nota && <Text style={s.nota}>{cat.nota}</Text>}

        <Pressable style={s.btn} onPress={nuevo}>
          <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
          <Text style={s.btnText}>{cat.nuevo}</Text>
        </Pressable>

        <TextInput
          style={s.input}
          value={q}
          onChangeText={setQ}
          placeholder="Buscar"
          placeholderTextColor={colors.textMuted}
          autoCorrect={false}
        />

        {loading && data?.tipo !== tipo && <Loading />}
        {error && data?.tipo !== tipo && <ErrorState message={error} onRetry={reload} />}
        {data?.tipo === tipo && filas.length === 0 && <Text style={s.muted}>No hay registros.</Text>}

        {filas.map(({ item, titulo, detalle }, n) => (
          <Card key={`${tipo}-${cat.llave(item)}-${n}`} style={s.row}>
            <Pressable style={{ flex: 1 }} onPress={() => (cat.editable ? editar(item) : undefined)} disabled={!cat.editable}>
              <Text style={s.itemTitle} numberOfLines={2}>{titulo}</Text>
              {detalle && <Text style={s.sub} numberOfLines={2}>{detalle}</Text>}
              {cat.inactivo?.(item) && <Text style={s.inactivo}>Inactivo</Text>}
            </Pressable>
            {cat.editable && (
              <Pressable onPress={() => editar(item)} hitSlop={10} accessibilityLabel="Editar">
                <Ionicons name="create-outline" size={22} color={colors.primary} />
              </Pressable>
            )}
            <Pressable onPress={() => eliminar(item, titulo)} hitSlop={10} accessibilityLabel="Eliminar">
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </Pressable>
          </Card>
        ))}
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  nota: { color: colors.textMuted, fontSize: 13 },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 13 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  input: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text,
  },
  muted: { color: colors.textMuted, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  itemTitle: { fontSize: 16, fontWeight: '900', color: colors.primary },
  sub: { color: colors.textMuted, marginTop: 2 },
  inactivo: { color: colors.danger, fontSize: 12, fontWeight: '700', marginTop: 2 },
});
