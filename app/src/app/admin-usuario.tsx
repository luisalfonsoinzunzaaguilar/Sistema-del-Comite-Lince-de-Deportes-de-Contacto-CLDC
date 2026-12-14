import { UsuarioFormScreen } from '@/features/admin/screens/UsuarioFormScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function AdminUsuario() {
  const { session } = useAuth();
  if (session?.rol !== 'administrador') return <SoloEstudiantes />;
  return <UsuarioFormScreen />;
}
