import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BackLink } from '@/shared/components/BackLink';
import { Card } from '@/shared/components/Card';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { altaAlumno, buscarEstudiantes } from '../api/instructorApi';
import { mensajeError } from '../format';
import type { EstudianteBusqueda } from '../types';

export function AltaAlumnoScreen() {
  const { idTaller: raw } = useLocalSearchParams<{ idTaller: string }>();
  const idTaller = Number(raw);

  const [q, setQ] = useState('');
  const [resultados, setResultados] = useState<EstudianteBusqueda[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);

  // Búsqueda con retraso para no llamar a la API en cada letra
  useEffect(() => {
    let cancelado = false;
    setBuscando(true);
    const t = setTimeout(async () => {
      try {
        const r = await buscarEstudiantes(idTaller, q);
        if (!cancelado) {
          setResultados(r);
          setError(null);
        }
      } catch (e) {
        if (!cancelado) setError(mensajeError(e));
      } finally {
        if (!cancelado) setBuscando(false);
      }
    }, 350);
    return () => {
      cancelado = true;
      clearTimeout(t);
    };
  }, [q, idTaller]);

  const inscribir = (e: EstudianteBusqueda) =>
    Alert.alert('Alta de alumno existente', `¿Inscribir a ${e.nombre} en este taller a partir de hoy?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Inscribir',
        onPress: async () => {
          try {
            await altaAlumno(idTaller, e.idEstudiante);
            router.back();
          } catch (err) {
            Alert.alert('No se pudo inscribir', mensajeError(err));
          }
        },
      },
    ]);

  return (
    <>
      <Screen
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={s.title}>Alta de alumno existente</Text>
            <Text style={s.subtitle}>Busca por nombre o matrícula. Solo aparecen estudiantes aún no inscritos en el taller.</Text>
            <TextInput
              style={s.input}
              value={q}
              onChangeText={setQ}
              placeholder="Nombre o matrícula"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        }
      >
        {error && <Text style={s.error}>{error}</Text>}
        {!error && !buscando && resultados.length === 0 && (
          <Text style={s.muted}>No se encontraron estudiantes.</Text>
        )}

        {resultados.map((e) => (
          <Card key={e.idEstudiante} style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{e.nombre}</Text>
              <Text style={s.sub}>
                {e.matricula} · {e.semestre}
              </Text>
            </View>
            <Pressable style={s.btn} onPress={() => inscribir(e)}>
              <Text style={s.btnText}>Inscribir</Text>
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
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2, marginBottom: 12 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },
  muted: { color: colors.textMuted, fontSize: 15 },
  error: { color: colors.danger, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
});
