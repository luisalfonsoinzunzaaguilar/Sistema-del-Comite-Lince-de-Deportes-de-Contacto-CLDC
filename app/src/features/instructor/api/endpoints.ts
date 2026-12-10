// Endpoints del panel del instructor (api/Controllers/InstructorPanelController.cs).
// Solo responden al rol "instructor" y solo con datos de los talleres que imparte.
const base = '/api/instructor';

export const instructorEndpoints = {
  resumen: `${base}/resumen`,
  sesiones: (idTaller?: number, soloMias = false) => {
    const q = [idTaller ? `idTaller=${idTaller}` : '', soloMias ? 'soloMias=true' : ''].filter(Boolean).join('&');
    return `${base}/sesiones${q ? `?${q}` : ''}`;
  },
  sesion: (idSesion: number) => `${base}/sesiones/${idSesion}`,
  sesionesTaller: (idTaller: number) => `${base}/talleres/${idTaller}/sesiones`,
  asistencia: (idSesion: number) => `${base}/sesiones/${idSesion}/asistencia`,
  alumnos: (idTaller: number) => `${base}/talleres/${idTaller}/alumnos`,
  alumno: (idTaller: number, idEstudiante: number) => `${base}/talleres/${idTaller}/alumnos/${idEstudiante}`,
  alumnoNuevo: (idTaller: number) => `${base}/talleres/${idTaller}/alumnos/nuevo`,
  emitirAlumno: (idTaller: number, idEstudiante: number) => `${base}/talleres/${idTaller}/alumnos/${idEstudiante}/emitir`,
  emitirTodos: (idTaller: number) => `${base}/talleres/${idTaller}/emitir`,
  carreras: `${base}/carreras`,
  buscarEstudiantes: (idTaller: number, q: string) =>
    `${base}/talleres/${idTaller}/estudiantes?q=${encodeURIComponent(q)}`,
  horarios: (idTaller: number) => `${base}/talleres/${idTaller}/horarios`,
  instructores: (idTaller: number) => `${base}/talleres/${idTaller}/instructores`,
};
