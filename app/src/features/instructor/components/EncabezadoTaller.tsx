import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { colors } from '@/shared/constants/theme';

/** Encabezado de las pantallas de un taller (Sesiones y Alumnos): menú, volver a "Mis talleres", nombre y subtítulo. */
export function EncabezadoTaller({
  nombre,
  subtitulo,
  onMenu,
}: {
  nombre: string;
  subtitulo?: string;
  onMenu: () => void;
}) {
  return (
    <View>
      <HeaderBar onMenu={onMenu} />
      <Pressable style={s.back} onPress={() => router.navigate('/seleccion-taller' as Href)} hitSlop={8}>
        <Ionicons name="chevron-back" size={20} color={colors.primary} />
        <Text style={s.backText}>Mis talleres</Text>
      </Pressable>
      <Text style={s.title}>{nombre}</Text>
      {subtitulo ? <Text style={s.subtitle}>{subtitulo}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  backText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  title: { fontSize: 26, fontWeight: '900', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 15, marginBottom: 12 },
});
