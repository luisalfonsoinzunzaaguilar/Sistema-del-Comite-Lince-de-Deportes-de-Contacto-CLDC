import { useOcultarBarra } from '@/shared/hooks/useOcultarBarra';

/** Versión en componente de useOcultarBarra, para poder ocultar la barra solo en ciertas condiciones. */
export function OcultarBarra() {
  useOcultarBarra();
  return null;
}
