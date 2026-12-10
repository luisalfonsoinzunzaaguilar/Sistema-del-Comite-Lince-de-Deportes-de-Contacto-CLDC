import { AltaAlumnoScreen } from '@/features/instructor/screens/AltaAlumnoScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function AltaAlumno() {
  const { session } = useAuth();
  if (session?.rol !== 'instructor') return <SoloEstudiantes />;
  return <AltaAlumnoScreen />;
}
