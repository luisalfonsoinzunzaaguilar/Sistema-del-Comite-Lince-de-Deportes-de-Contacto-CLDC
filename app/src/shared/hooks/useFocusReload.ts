import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';

/** Vuelve a cargar los datos cada vez que la pantalla recupera el foco (al volver de un formulario), salvo la primera vez. */
export function useFocusReload(reload: () => void | Promise<void>) {
  const latest = useRef(reload);
  latest.current = reload;
  const first = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      void latest.current();
    }, []),
  );
}
