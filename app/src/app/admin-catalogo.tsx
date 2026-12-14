import { CatalogoFormScreen } from '@/features/admin/screens/CatalogoFormScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function AdminCatalogo() {
  const { session } = useAuth();
  if (session?.rol !== 'administrador') return <SoloEstudiantes />;
  return <CatalogoFormScreen />;
}
