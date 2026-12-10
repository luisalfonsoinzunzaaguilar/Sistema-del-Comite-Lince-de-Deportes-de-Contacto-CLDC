import { AsistenciaScreen } from '@/features/instructor/screens/AsistenciaScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function Asistencia() {
  const { session } = useAuth();
  if (session?.rol !== 'instructor') return <SoloEstudiantes />;
  return <AsistenciaScreen />;
}
