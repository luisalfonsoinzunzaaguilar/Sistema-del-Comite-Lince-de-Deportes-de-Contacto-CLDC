import { SesionComiteScreen } from '@/features/comite/screens/SesionComiteScreen';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

export default function SesionComite() {
  const { session } = useAuth();
  if (session?.rol !== 'comite') return <SoloEstudiantes />;
  return <SesionComiteScreen />;
}
