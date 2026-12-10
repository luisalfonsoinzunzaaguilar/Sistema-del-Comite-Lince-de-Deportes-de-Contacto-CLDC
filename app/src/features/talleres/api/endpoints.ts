// Endpoints de la API solo para el rol "estudiante": devuelven únicamente los datos del estudiante del token.
export const talleresEndpoints = {
  miResumen: '/api/mi/resumen',
  miHoras: (idTaller: number | null) => `/api/mi/horas${idTaller ? `?idTaller=${idTaller}` : ''}`,
  miCalendario: (idTaller: number | null) => `/api/mi/calendario${idTaller ? `?idTaller=${idTaller}` : ''}`,
};
