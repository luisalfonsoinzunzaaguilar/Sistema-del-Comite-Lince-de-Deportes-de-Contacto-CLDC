// Endpoints del panel del instructor (api/Controllers/InstructorPanelController.cs).
// Solo responden al rol "instructor" y solo con datos de los talleres que imparte.
const base = '/api/instructor';

export const instructorEndpoints = {
  resumen: `${base}/resumen`,
  sesiones: (idTaller?: number) => `${base}/sesiones${idTaller ? `?idTaller=${idTaller}` : ''}`,
  sesion: (idSesion: number) => `${base}/sesiones/${idSesion}`,
  sesionesTaller: (idTaller: number) => `${base}/talleres/${idTaller}/sesiones`,
  asistencia: (idSesion: number) => `${base}/sesiones/${idSesion}/asistencia`,
  alumnos: (idTaller: number) => `${base}/talleres/${idTaller}/alumnos`,
  alumno: (idTaller: number, idEstudiante: number) => `${base}/talleres/${idTaller}/alumnos/${idEstudiante}`,
  buscarEstudiantes: (idTaller: number, q: string) =>
    `${base}/talleres/${idTaller}/estudiantes?q=${encodeURIComponent(q)}`,
  horarios: (idTaller: number) => `${base}/talleres/${idTaller}/horarios`,
  instructores: (idTaller: number) => `${base}/talleres/${idTaller}/instructores`,
};
