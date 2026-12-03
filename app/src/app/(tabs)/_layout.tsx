import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useState } from 'react';
import type { ColorValue } from 'react-native';
import { colors } from '@/shared/constants/theme';
import { useAuth } from '@/shared/hooks/useAuth';
import { OcultarBarraProvider } from '@/shared/hooks/useOcultarBarra';

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} size={size + 2} color={color} />
  );

const barraBase = {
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
} as const;

// Se aplica además de display:'none' para que la barra desaparezca en cualquier versión de la navegación.
const barraOculta = { display: 'none', height: 0, opacity: 0, overflow: 'hidden' } as const;

export default function TabsLayout() {
  const rol = useAuth().session?.rol;
  // Para el comité, la primera pestaña (ruta "talleres") es el Panel.
  const esComite = rol === 'comite';
  // Las pantallas que llaman a useOcultarBarra() esconden la barra mientras tienen el foco.
  const [ocultar, setOcultar] = useState(false);

  return (
    <OcultarBarraProvider onChange={setOcultar}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontWeight: '700',
            fontSize: 12,
          },
          tabBarStyle: ocultar ? barraOculta : barraBase,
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
    </OcultarBarraProvider>
  );
}
