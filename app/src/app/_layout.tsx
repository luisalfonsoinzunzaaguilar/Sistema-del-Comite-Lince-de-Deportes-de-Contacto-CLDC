import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/shared/hooks/useAuth';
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
      <Navigation />
    </AuthProvider>
  );
}
