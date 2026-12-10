import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

/**
 * Taller con el que se está trabajando. id = null significa "Comité Lince de Deportes de Contacto":
 * la vista conjunta de todos los talleres del estudiante (solo existe en el módulo del estudiante).
 */
export interface TallerSeleccionado {
  id: number | null;
  nombre: string;
}

export const NOMBRE_COMITE = 'Comite Lince de Deportes de Contacto';

interface Ctx {
  seleccion: TallerSeleccionado | null;
  seleccionar: (t: TallerSeleccionado) => void;
}

const TallerSeleccionadoContext = createContext<Ctx>({ seleccion: null, seleccionar: () => {} });

/** Vive en el layout de las pestañas: Horas, Sesiones, Alumnos y Calendario leen de aquí el taller elegido. */
export function TallerSeleccionadoProvider({ children }: { children: ReactNode }) {
  const [seleccion, seleccionar] = useState<TallerSeleccionado | null>(null);
  const value = useMemo(() => ({ seleccion, seleccionar }), [seleccion]);
  return <TallerSeleccionadoContext.Provider value={value}>{children}</TallerSeleccionadoContext.Provider>;
}

export const useTallerSeleccionado = () => useContext(TallerSeleccionadoContext);
