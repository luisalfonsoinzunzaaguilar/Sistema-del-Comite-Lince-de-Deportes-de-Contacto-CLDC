import { Redirect, type Href } from 'expo-router';
import { useAuth } from '@/shared/hooks/useAuth';

/** Administrador: su Inicio. Comité: su Panel (pestaña). Estudiante e instructor: primero eligen taller, sin barra inferior. */
export default function Index() {
  const rol = useAuth().session?.rol;
  const destino = rol === 'administrador' ? '/(tabs)/admin' : rol === 'comite' ? '/(tabs)/talleres' : '/seleccion-taller';
  return <Redirect href={destino as Href} />;
}
