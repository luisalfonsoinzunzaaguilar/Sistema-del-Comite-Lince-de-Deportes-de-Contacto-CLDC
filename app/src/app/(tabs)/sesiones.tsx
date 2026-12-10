import { SesionesInstructor } from '@/features/instructor/screens/SesionesInstructor';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function Sesiones() {
  const { session } = useAuth();
  if (session?.rol !== 'instructor') return <SoloEstudiantes />;
  return <SesionesInstructor />;
}
