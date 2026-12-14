import { InicioAdmin } from '@/features/admin/screens/InicioAdmin';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

/** Pestaña del módulo del administrador. */
export default function Pantalla() {
  const { session } = useAuth();
  if (session?.rol !== 'administrador') return <SoloEstudiantes />;
  return <InicioAdmin />;
}
