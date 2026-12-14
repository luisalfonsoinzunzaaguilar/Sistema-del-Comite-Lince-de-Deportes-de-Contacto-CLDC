import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/shared/hooks/useAuth';
import { TallerSeleccionadoProvider } from '@/shared/hooks/useTallerSeleccionado';
import { Loading } from '@/shared/components/ScreenState';

/**
 * Protección de rutas con Stack.Protected (recomendado desde SDK 53 y estable en 58):
 * sin sesión solo existe /login; con sesión, el resto. Expo Router redirige solo
 * cuando cambia la sesión, sin useEffect ni router.replace.
 */
function Navigation() {
  const { session, loading } = useAuth();
  if (loading) return <Loading />;

  const loggedIn = !!session;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={loggedIn}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        {/* Selección de taller y perfil de estudiante/instructor: sin barra inferior */}
        <Stack.Screen name="seleccion-taller" />
        <Stack.Screen name="mi-perfil" />
        {/* Formularios del instructor: se abren encima de las pestañas y al volver se regresa a la pestaña de origen */}
        <Stack.Screen name="sesion-form" />
        <Stack.Screen name="alta-alumno" />
        <Stack.Screen name="nuevo-alumno" />
        <Stack.Screen name="asistencia/[idSesion]" />
        {/* Formularios del administrador */}
        <Stack.Screen name="admin-usuario" />
        <Stack.Screen name="admin-catalogo" />
      </Stack.Protected>
      <Stack.Protected guard={!loggedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <TallerSeleccionadoProvider>
        <Navigation />
      </TallerSeleccionadoProvider>
    </AuthProvider>
  );
}
