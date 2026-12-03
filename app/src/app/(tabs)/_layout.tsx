import { Ionicons } from '@expo/vector-icons';
import { Tabs, useSegments } from 'expo-router';
import type { ColorValue } from 'react-native';
import { colors } from '@/shared/constants/theme';
import { useAuth } from '@/shared/hooks/useAuth';

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} size={size + 2} color={color} />
  );

export default function TabsLayout() {
  const rol = useAuth().session?.rol;
  // Para el comité, la primera pestaña (ruta "talleres") es el Panel.
  const esComite = rol === 'comite';
  // La lista de talleres del instructor (/talleres, sin detalle) no lleva barra inferior:
  // desde ahí el Perfil se abre con el menú lateral.
  const segments = useSegments() as string[];
  const ocultarBarra = rol === 'instructor' && segments[1] === 'talleres' && segments.length === 2;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontWeight: '700',
          fontSize: 12,
        },
        tabBarStyle: ocultarBarra ? { display: 'none' } : {
          position: 'absolute',
          bottom: 12,
          left: 15,
          right: 15,
          height: 64,
          paddingBottom: 7,
          paddingTop: 6,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          borderRadius: 24,
          elevation: 5,
          shadowColor: '#000000',
          shadowOpacity: 0.10,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 3 },
        },
      }}
    >
      <Tabs.Screen
        name="talleres"
        options={{
          title: esComite ? 'Panel' : 'Talleres',
          tabBarIcon: icon(esComite ? 'stats-chart-outline' : 'home'),
        }}
      />

      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Calendario',
          tabBarIcon: icon('calendar-outline'),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: icon('person-outline'),
        }}
      />
    </Tabs>
  );
}
