import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMiResumen } from '@/features/talleres/api/talleresApi';
import { colors } from '@/shared/constants/theme';
import { useAuth } from '@/shared/hooks/useAuth';

const ROL: Record<string, string> = { estudiante: 'Estudiante', instructor: 'Instructor', comite: 'Comité', administrador: 'Administrador' };
const ANCHO = Math.min(Dimensions.get('window').width * 0.78, 320);

// Nombre completo del estudiante por login, para no pedirlo cada vez que se abre el menú
const nombres = new Map<string, string>();

/** Menú lateral: una card a la izquierda, de arriba a abajo, con Perfil y, debajo, Cerrar sesión. */
export function UserMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { session, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const x = useRef(new Animated.Value(-ANCHO)).current;
  const [montado, setMontado] = useState(visible); // se mantiene montado mientras corre la animación de salida
  const login = session?.login ?? '';
  const esEstudiante = session?.rol === 'estudiante';
  const [nombre, setNombre] = useState<string | null>(nombres.get(login) ?? null);

  // El JWT no trae el nombre: el del estudiante sale de su relación con Estudiante (GET /api/mi/resumen)
  useEffect(() => {
    if (!visible || !esEstudiante || nombre) return;
    let cancelado = false;
    getMiResumen()
      .then((r) => {
        nombres.set(login, r.estudiante.nombre);
        if (!cancelado) setNombre(r.estudiante.nombre);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [visible, esEstudiante, nombre, login]);

  useEffect(() => {
    if (visible) {
      setMontado(true);
      Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    } else {
      Animated.timing(x, { toValue: -ANCHO, duration: 180, useNativeDriver: true }).start(({ finished }) => {
        if (finished) setMontado(false);
      });
    }
  }, [visible, x]);

  return (
    <Modal transparent statusBarTranslucent visible={montado} animationType="none" onRequestClose={onClose}>
      <View style={s.root}>
        <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Cerrar menú" />
        <Animated.View
          style={[s.panel, { width: ANCHO, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16, transform: [{ translateX: x }] }]}
        >
          <View style={s.top}>
            <View style={s.brand}>
              <View style={s.seal}>
                <Text style={s.sealText}>U</Text>
              </View>
              <Text style={s.brandText}>UAdeO</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Cerrar menú">
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={s.user}>
            <Text style={s.login} numberOfLines={2}>
              {esEstudiante ? (nombre ?? session?.login) : session?.login}
            </Text>
            <Text style={s.rol}>{ROL[session?.rol ?? ''] ?? session?.rol}</Text>
          </View>

          <Item
            icon="person-outline"
            label="Perfil"
            onPress={() => {
              onClose();
              router.navigate((session?.rol === 'comite' || session?.rol === 'administrador' ? '/perfil' : '/mi-perfil') as Href);
            }}
          />
          <Item
            icon="log-out-outline"
            label="Cerrar sesión"
            onPress={() => {
              onClose();
              void signOut();
            }}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

function Item({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.item, pressed && s.itemPressed]} accessibilityRole="button">
      <Ionicons name={icon} size={22} color="#FFFFFF" />
      <Text style={s.itemText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(59,18,38,0.45)' },
  panel: {
    height: '100%',
    backgroundColor: colors.primary,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
    paddingHorizontal: 18,
    gap: 8,
    elevation: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 4, height: 0 },
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seal: {
    width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
  },
  sealText: { color: '#FFFFFF', fontWeight: '800', fontSize: 18 },
  brandText: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', letterSpacing: 0.5 },
  user: {
    marginTop: 12,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.25)',
  },
  login: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  rol: { color: colors.primarySoft, fontSize: 14, marginTop: 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  itemPressed: { backgroundColor: 'rgba(255,255,255,0.22)' },
  itemText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
