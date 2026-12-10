import { SesionFormScreen } from '@/features/instructor/screens/SesionFormScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function SesionForm() {
  const { session } = useAuth();
  if (session?.rol !== 'instructor') return <SoloEstudiantes />;
  return <SesionFormScreen />;
}
