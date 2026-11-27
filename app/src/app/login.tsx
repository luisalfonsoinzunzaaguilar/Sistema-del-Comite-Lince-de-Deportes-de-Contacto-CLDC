import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError } from '@/shared/api/ApiError';
import { colors, radius } from '@/shared/constants/theme';
import { useAuth } from '@/shared/hooks/useAuth';

export default function Login() {
  const { signIn } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await signIn({ login: usuario.trim(), password });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.wrap}>
        <View style={s.seal}><Text style={s.sealText}>U</Text></View>
        <Text style={s.brand}>UAdeO</Text>
        <Text style={s.sub}>Comité Lince de Deportes de Contacto</Text>

        <TextInput
          style={s.input} placeholder="Matrícula o teléfono" placeholderTextColor={colors.textMuted}
          autoCapitalize="none" autoCorrect={false} keyboardType="default" value={usuario} onChangeText={setUsuario}
        />
        <TextInput
          style={s.input} placeholder="Contraseña" placeholderTextColor={colors.textMuted}
          secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={submit}
        />
        {error && <Text style={s.error}>{error}</Text>}

        <Pressable onPress={submit} disabled={busy} style={[s.btn, busy && { opacity: 0.6 }]}>
          <Text style={s.btnText}>{busy ? 'Entrando…' : 'Iniciar sesión'}</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  wrap: { flex: 1, justifyContent: 'center', padding: 28, gap: 12 },
  seal: { alignSelf: 'center', width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sealText: { color: colors.primary, fontSize: 40, fontWeight: '900' },
  brand: { textAlign: 'center', color: colors.primary, fontSize: 34, fontWeight: '900' },
  sub: { textAlign: 'center', color: colors.textMuted, marginBottom: 18 },
  input: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 14, fontSize: 16, color: colors.text },
  error: { color: colors.danger, textAlign: 'center' },
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, padding: 15, alignItems: 'center', marginTop: 6 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
