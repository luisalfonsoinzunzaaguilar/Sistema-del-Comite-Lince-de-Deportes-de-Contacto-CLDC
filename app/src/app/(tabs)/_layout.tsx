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

/**
 * Pestañas por rol. Las que llevan href: null quedan ocultas y NO se puede navegar a ellas (el router redirige),
 * por eso la selección de taller (/seleccion-taller) y el perfil de estudiante/instructor (/mi-perfil) son pantallas
 * raíz fuera de las pestañas:
 *  - Estudiante: Taller (horas) y Calendario, del taller elegido.
 *  - Instructor: Sesiones, Alumnos y Calendario, del taller elegido.
 *  - Comité: Panel, Calendario y Perfil.
 *  - Administrador: Inicio, Usuarios, Catálogos y Perfil.
 */
export default function TabsLayout() {
  const rol = useAuth().session?.rol;
  const esComite = rol === 'comite';
  const esEstudiante = rol === 'estudiante';
  const esInstructor = rol === 'instructor';
  const esAdmin = rol === 'administrador';
  // Las pantallas que llaman a useOcultarBarra() esconden la barra mientras tienen el foco.
  const [ocultar, setOcultar] = useState(false);

  return (
      <OcultarBarraProvider onChange={setOcultar}>
        <Tabs
          backBehavior="history"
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
          {/* Selección de taller (estudiante e instructor) o Panel (comité) */}
          <Tabs.Screen
            name="talleres"
            options={{
              title: 'Panel',
              href: esComite ? undefined : null,
              tabBarIcon: icon('stats-chart-outline'),
            }}
          />

          <Tabs.Screen
            name="horas"
            options={{
              title: 'Taller',
              href: esEstudiante ? undefined : null,
              tabBarIcon: icon('home'),
            }}
          />

          <Tabs.Screen
            name="sesiones"
            options={{
              title: 'Sesiones',
              href: esInstructor ? undefined : null,
              tabBarIcon: icon('time-outline'),
            }}
          />

          <Tabs.Screen
            name="alumnos"
            options={{
              title: 'Alumnos',
              href: esInstructor ? undefined : null,
              tabBarIcon: icon('people-outline'),
            }}
          />

          <Tabs.Screen
            name="admin"
            options={{
              title: 'Inicio',
              href: esAdmin ? undefined : null,
              tabBarIcon: icon('speedometer-outline'),
            }}
          />

          <Tabs.Screen
            name="usuarios"
            options={{
              title: 'Usuarios',
              href: esAdmin ? undefined : null,
              tabBarIcon: icon('people-circle-outline'),
            }}
          />

          <Tabs.Screen
            name="catalogos"
            options={{
              title: 'Catálogos',
              href: esAdmin ? undefined : null,
              tabBarIcon: icon('library-outline'),
            }}
          />

          <Tabs.Screen
            name="calendario"
            options={{
              title: 'Calendario',
              href: esAdmin ? null : undefined,
              tabBarIcon: icon('calendar-outline'),
            }}
          />

          <Tabs.Screen
            name="perfil"
            options={{
              title: 'Perfil',
              href: esComite || esAdmin ? undefined : null,
              tabBarIcon: icon('person-outline'),
            }}
          />
        </Tabs>
      </OcultarBarraProvider>
  );
}
