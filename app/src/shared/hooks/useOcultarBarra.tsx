import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';

type Setter = (oculta: boolean) => void;
const OcultarBarraContext = createContext<Setter>(() => {});

/** La envuelve el layout de las pestañas; ahí vive el estado que decide si la barra inferior se ve. */
export function OcultarBarraProvider({ onChange, children }: { onChange: Setter; children: ReactNode }) {
  return <OcultarBarraContext.Provider value={onChange}>{children}</OcultarBarraContext.Provider>;
}

/** Mientras la pantalla que la llama tenga el foco, la barra de pestañas inferior no se muestra. */
export function useOcultarBarra() {
  const setOculta = useContext(OcultarBarraContext);
  useFocusEffect(
    useCallback(() => {
      setOculta(true);
      return () => setOculta(false);
    }, [setOculta]),
  );
}
