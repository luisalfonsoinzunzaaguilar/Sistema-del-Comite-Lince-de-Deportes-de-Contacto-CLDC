import { Redirect, type Href } from 'expo-router';
import { useAuth } from '@/shared/hooks/useAuth';

/** Comité: su Panel (pestaña). Estudiante e instructor: primero eligen taller, sin barra inferior. */
export default function Index() {
  const rol = useAuth().session?.rol;
  return <Redirect href={(rol === 'comite' ? '/(tabs)/talleres' : '/seleccion-taller') as Href} />;
}
