import { PanelComite } from '@/features/comite/screens/PanelComite';
import { SoloEstudiantes } from '@/shared/components/SoloEstudiantes';
import { useAuth } from '@/shared/hooks/useAuth';

/** Pestaña "Panel" del comité. La selección de taller de estudiante e instructor está en /seleccion-taller. */
export default function Talleres() {
  const { session } = useAuth();
  if (session?.rol !== 'comite') return <SoloEstudiantes />;
  return <PanelComite />;
}
