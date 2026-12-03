// Endpoints del módulo del comité (api/Controllers/ComiteController.cs). Solo responden al rol "comite".
const base = '/api/comite';

export const comiteEndpoints = {
  filtros: `${base}/filtros`,
  panel: (idTaller: number, idPeriodo: number) => `${base}/panel?idTaller=${idTaller}&idPeriodo=${idPeriodo}`,
  sesiones: (anio: number, mes: number) => `${base}/sesiones?anio=${anio}&mes=${mes}`,
  sesion: (idSesion: number) => `${base}/sesiones/${idSesion}`,
};
