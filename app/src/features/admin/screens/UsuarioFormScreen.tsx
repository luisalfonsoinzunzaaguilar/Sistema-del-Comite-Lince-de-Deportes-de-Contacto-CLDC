import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BackLink } from '@/shared/components/BackLink';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SelectField } from '@/shared/components/SelectField';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useAuth } from '@/shared/hooks/useAuth';
import { mensajeError } from '@/features/instructor/format';
import type { Rol } from '@/shared/types/api';
import { cambiarPassword, crearUsuario, editarUsuario, eliminarUsuario, getUsuario } from '../api/adminApi';
import { Campo, f, Interruptor } from '../components/FormBits';
import { listarCatalogo } from '../catalogos';
import { ROLES_OPCIONES } from '../format';

/** Alta y edición de una cuenta de acceso (con ?id= edita, sin id crea). */
export function UsuarioFormScreen() {
  const { id: raw } = useLocalSearchParams<{ id?: string }>();
  const idUsuario = raw ? Number(raw) : null;
  const { session } = useAuth();

  const existente = useAsync(async () => (idUsuario ? getUsuario(idUsuario) : null), [idUsuario]);
  const estudiantes = useAsync(() => listarCatalogo('estudiantes'));
  const instructores = useAsync(() => listarCatalogo('instructores'));

  const [login, setLogin] = useState('');
  const [rol, setRol] = useState<Rol>('estudiante');
  const [idEstudiante, setIdEstudiante] = useState<number | null>(null);
  const [idInstructor, setIdInstructor] = useState<number | null>(null);
  const [activo, setActivo] = useState(true);
  const [password, setPassword] = useState('');
  const [nueva, setNueva] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);

  // Al cargar la cuenta existente se llenan los campos
  useEffect(() => {
    const u = existente.data;
    if (!u) return;
    setLogin(u.login);
    setRol(u.rol);
    setIdEstudiante(u.idEstudiante);
    setIdInstructor(u.idInstructor);
    setActivo(u.activo);
  }, [existente.data]);

  const esPropia = idUsuario !== null && idUsuario === session?.idUsuario;

  const cambiarRol = (r: Rol) => {
    setRol(r);
    if (r !== 'estudiante') setIdEstudiante(null);
    if (r !== 'instructor') setIdInstructor(null);
  };

  const validar = (): string | null => {
    if (!login.trim()) return 'Escribe el login.';
    if (rol === 'estudiante' && idEstudiante === null) return 'Elige el estudiante al que pertenece la cuenta.';
    if (rol === 'instructor' && idInstructor === null) return 'Elige el instructor al que pertenece la cuenta.';
    if (idUsuario === null && password.length < 8) return 'La contraseña inicial debe tener al menos 8 caracteres.';
    return null;
  };

  const guardar = async () => {
    const msg = validar();
    setError(msg);
    if (msg) return;

    const body = { login: login.trim(), rol, idEstudiante, idInstructor, activo };
    setGuardando(true);
    try {
      if (idUsuario === null) await crearUsuario({ ...body, password });
      else await editarUsuario(idUsuario, body);
      router.back();
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const restablecer = async () => {
    if (idUsuario === null) return;
    if (nueva.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setError(null);
    setGuardando(true);
    try {
      await cambiarPassword(idUsuario, nueva);
      setNueva('');
      Alert.alert('Contraseña actualizada', `Ya puede iniciar sesión "${login}" con la nueva contraseña.`);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = () =>
    Alert.alert('Eliminar usuario', `¿Eliminar la cuenta "${login}"? Ya no podrá iniciar sesión. Si solo quieres bloquear el acceso, desactívala.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminarUsuario(idUsuario!);
            router.back();
          } catch (e) {
            Alert.alert('No se pudo eliminar', mensajeError(e));
          }
        },
      },
    ]);

  if (idUsuario !== null && existente.loading && !existente.data) return <Loading />;
  if (existente.error) return <ErrorState message={existente.error} onRetry={existente.reload} />;

  return (
    <>
      <Screen
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={f.title}>{idUsuario === null ? 'Nuevo usuario' : 'Editar usuario'}</Text>
            <Text style={f.subtitle}>
              Estudiante: login = matrícula. Instructor: login = teléfono. Administrador y comité: el login que elijas.
            </Text>
          </View>
        }
      >
        <Campo label="Login">
          <TextInput style={f.input} value={login} onChangeText={setLogin} placeholder="Usuario" autoCapitalize="none" autoCorrect={false} />
        </Campo>

        <SelectField label="Rol" options={ROLES_OPCIONES} value={rol} onChange={cambiarRol} />
        {esPropia && <Text style={s.hint}>Es tu cuenta: no puedes cambiar tu rol ni desactivarla.</Text>}

        {rol === 'estudiante' && (
          <SelectField
            label="Estudiante"
            options={(estudiantes.data ?? []).map((e) => ({ value: e.idEstudiante as number, label: `${e.nombre} (${e.matricula})` }))}
            value={idEstudiante}
            onChange={setIdEstudiante}
          />
        )}
        {rol === 'instructor' && (
          <SelectField
            label="Instructor"
            options={(instructores.data ?? []).map((i) => ({ value: i.idInstructor as number, label: i.nombre }))}
            value={idInstructor}
            onChange={setIdInstructor}
          />
        )}
        {(estudiantes.error || instructores.error) && <Text style={f.error}>{estudiantes.error ?? instructores.error}</Text>}

        <Interruptor label={activo ? 'Cuenta activa' : 'Cuenta inactiva'} value={activo} onChange={setActivo} />

        {idUsuario === null && (
          <Campo label="Contraseña inicial (mínimo 8 caracteres)">
            <TextInput
              style={f.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Contraseña"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </Campo>
        )}

        {error && <Text style={f.error}>{error}</Text>}

        <Pressable style={[s.btn, guardando && s.disabled]} onPress={guardar} disabled={guardando}>
          <Text style={s.btnText}>{guardando ? 'Guardando…' : idUsuario === null ? 'Crear usuario' : 'Guardar cambios'}</Text>
        </Pressable>

        {idUsuario !== null && (
          <>
            <View style={s.sep} />
            <Campo label="Restablecer contraseña (mínimo 8 caracteres)">
              <TextInput
                style={f.input}
                value={nueva}
                onChangeText={setNueva}
                placeholder="Nueva contraseña"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </Campo>
            <Pressable style={[s.outline, guardando && s.disabled]} onPress={restablecer} disabled={guardando}>
              <Text style={s.outlineText}>Cambiar contraseña</Text>
            </Pressable>

            {!esPropia && (
              <Pressable style={s.danger} onPress={eliminar}>
                <Text style={s.dangerText}>Eliminar usuario</Text>
              </Pressable>
            )}
          </>
        )}
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  hint: { color: colors.textMuted, fontSize: 13 },
  sep: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 13, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.6 },
  outline: { borderWidth: 2, borderColor: colors.primary, borderRadius: radius.pill, paddingVertical: 11, alignItems: 'center' },
  outlineText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  danger: { borderWidth: 2, borderColor: colors.danger, borderRadius: radius.pill, paddingVertical: 11, alignItems: 'center', marginTop: 8 },
  dangerText: { color: colors.danger, fontWeight: '800', fontSize: 15 },
});
