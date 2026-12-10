import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BackLink } from '@/shared/components/BackLink';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { SelectField } from '@/shared/components/SelectField';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { crearAlumnoNuevo, getCarreras } from '../api/instructorApi';
import { mensajeError } from '../format';

const SEMESTRES = ['1ero', '2ndo', '3ero', '4to', '5to', '6to', '7mo', '8vo', 'Postgrado'].map((v) => ({ value: v, label: v }));

/** Crea un estudiante desde cero (con su cuenta: login = matrícula) y lo inscribe en el taller del instructor. */
export function NuevoAlumnoScreen() {
  const { idTaller: raw } = useLocalSearchParams<{ idTaller: string }>();
  const idTaller = Number(raw);

  const carreras = useAsync(getCarreras);
  const [nombre, setNombre] = useState('');
  const [matricula, setMatricula] = useState('');
  const [idCarrera, setIdCarrera] = useState<number | null>(null);
  const [semestre, setSemestre] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);

  const validar = (): string | null => {
    if (nombre.trim().length < 3) return 'Escribe el nombre completo del alumno.';
    if (!/^[0-9]{8}$/.test(matricula)) return 'La matrícula debe tener exactamente 8 dígitos.';
    if (idCarrera === null) return 'Elige la carrera.';
    if (semestre === null) return 'Elige el semestre.';
    if (password.length < 6) return 'La contraseña inicial debe tener al menos 6 caracteres.';
    return null;
  };

  const guardar = async () => {
    const msg = validar();
    setError(msg);
    if (msg || idCarrera === null || semestre === null) return;

    setGuardando(true);
    try {
      await crearAlumnoNuevo(idTaller, { nombre: nombre.trim(), matricula, idCarrera, semestre, password });
      Alert.alert('Alumno creado', `${nombre.trim()} quedó inscrito en este taller. Inicia sesión con su matrícula.`, [
        { text: 'Aceptar', onPress: () => router.back() },
      ]);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Screen
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={s.title}>Crear nuevo alumno</Text>
            <Text style={s.subtitle}>
              Para alguien que aún no está en el sistema. Se crea su cuenta (usuario = matrícula) y se inscribe en este taller a partir de hoy.
            </Text>
          </View>
        }
      >
        <Campo label="Nombre completo">
          <TextInput style={s.input} value={nombre} onChangeText={setNombre} placeholder="Nombre y apellidos" autoCapitalize="words" />
        </Campo>

        <Campo label="Matrícula (8 dígitos)">
          <TextInput
            style={s.input}
            value={matricula}
            onChangeText={(t) => setMatricula(t.replace(/\D/g, '').slice(0, 8))}
            placeholder="24040013"
            keyboardType="number-pad"
            maxLength={8}
          />
        </Campo>

        <SelectField
          label="Carrera"
          options={(carreras.data ?? []).map((c) => ({ value: c.idCarrera, label: c.nombre }))}
          value={idCarrera}
          onChange={setIdCarrera}
        />
        {carreras.error && <Text style={s.error}>{carreras.error}</Text>}

        <SelectField label="Semestre" options={SEMESTRES} value={semestre} onChange={setSemestre} />

        <Campo label="Contraseña inicial (mínimo 6 caracteres)">
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Contraseña"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
        </Campo>

        {error && <Text style={s.error}>{error}</Text>}

        <Pressable style={[s.btn, guardando && s.btnDisabled]} onPress={guardar} disabled={guardando}>
          <Text style={s.btnText}>{guardando ? 'Creando…' : 'Crear alumno e inscribir'}</Text>
        </Pressable>
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const Campo = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={{ gap: 4 }}>
    <Text style={s.label}>{label}</Text>
    {children}
  </View>
);

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 2, marginBottom: 12 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.danger, fontSize: 14 },
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 13, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
