import { NuevoAlumnoScreen } from '@/features/instructor/screens/NuevoAlumnoScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function NuevoAlumno() {
  const { session } = useAuth();
  if (session?.rol !== 'instructor') return <SoloEstudiantes />;
  return <NuevoAlumnoScreen />;
}
