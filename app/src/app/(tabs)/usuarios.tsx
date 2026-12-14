import { UsuariosAdmin } from '@/features/admin/screens/UsuariosAdmin';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

/** Pestaña del módulo del administrador. */
export default function Pantalla() {
  const { session } = useAuth();
  if (session?.rol !== 'administrador') return <SoloEstudiantes />;
  return <UsuariosAdmin />;
}
