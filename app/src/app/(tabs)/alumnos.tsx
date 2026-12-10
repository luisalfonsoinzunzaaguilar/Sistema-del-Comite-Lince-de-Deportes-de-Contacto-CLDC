import { AlumnosInstructor } from '@/features/instructor/screens/AlumnosInstructor';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function Alumnos() {
  const { session } = useAuth();
  if (session?.rol !== 'instructor') return <SoloEstudiantes />;
  return <AlumnosInstructor />;
}
