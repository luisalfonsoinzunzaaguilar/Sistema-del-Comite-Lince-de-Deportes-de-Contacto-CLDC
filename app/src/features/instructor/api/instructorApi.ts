import { apiClient } from '@/shared/api/apiClient';
import type {
  AlumnoInstructor,
  AsistenciaAlumno,
  Carrera,
  EstudianteBusqueda,
  HorarioTaller,
  InstructorHabilitado,
  InstructorResumen,
  NuevoAlumnoForm,
  ResultadoEmitir,
  SesionForm,
  SesionInstructor,
} from '../types';
import { instructorEndpoints as ep } from './endpoints';

/** La API devuelve HH:mm:ss; la app trabaja con HH:mm. */
const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);
const withSeconds = (t: string | null) => (t && t.length === 5 ? `${t}:00` : t);

const normalizeSesion = (s: SesionInstructor): SesionInstructor => ({
  ...s,
  fecha: s.fecha.slice(0, 10),
  horaInicio: hhmm(s.horaInicio),
  horaFin: hhmm(s.horaFin),
});

const toBody = (f: SesionForm) => ({
  fecha: f.fecha,
  idHorarioTaller: f.idHorarioTaller,
  horaInicio: withSeconds(f.horaInicio),
  horaFin: withSeconds(f.horaFin),
  idInstructor: f.idInstructor,
});

export const getInstructorResumen = () => apiClient.get<InstructorResumen>(ep.resumen);

/** soloMias = true deja únicamente las sesiones que imparte el instructor que inició sesión. */
export async function getSesiones(idTaller?: number, soloMias = false): Promise<SesionInstructor[]> {
  const list = await apiClient.get<SesionInstructor[]>(ep.sesiones(idTaller, soloMias));
  return list.map(normalizeSesion);
}

export async function crearSesion(idTaller: number, form: SesionForm): Promise<SesionInstructor> {
  return normalizeSesion(await apiClient.post<SesionInstructor>(ep.sesionesTaller(idTaller), toBody(form)));
}

export async function editarSesion(idSesion: number, form: SesionForm): Promise<SesionInstructor> {
  return normalizeSesion(await apiClient.put<SesionInstructor>(ep.sesion(idSesion), toBody(form)));
}

export const eliminarSesion = (idSesion: number) => apiClient.delete<void>(ep.sesion(idSesion));

export const getAsistencia = (idSesion: number) => apiClient.get<AsistenciaAlumno[]>(ep.asistencia(idSesion));

export const marcarAsistencia = (idSesion: number, idEstudiante: number, asistio: boolean) =>
  apiClient.put<void>(ep.asistencia(idSesion), { idEstudiante, asistio });

export const getAlumnos = (idTaller: number) => apiClient.get<AlumnoInstructor[]>(ep.alumnos(idTaller));

export const buscarEstudiantes = (idTaller: number, q: string) =>
  apiClient.get<EstudianteBusqueda[]>(ep.buscarEstudiantes(idTaller, q));

export const altaAlumno = (idTaller: number, idEstudiante: number) =>
  apiClient.post<void>(ep.alumnos(idTaller), { idEstudiante });

/** Alta de un estudiante que no existe en el sistema: se crea con su cuenta y queda inscrito en este taller. */
export const crearAlumnoNuevo = (idTaller: number, form: NuevoAlumnoForm) =>
  apiClient.post<void>(ep.alumnoNuevo(idTaller), form);

export const getCarreras = () => apiClient.get<Carrera[]>(ep.carreras);

/** Pasa a emitidas las horas pendientes de un alumno del taller. */
export const emitirHorasAlumno = (idTaller: number, idEstudiante: number) =>
  apiClient.post<ResultadoEmitir>(ep.emitirAlumno(idTaller, idEstudiante));

/** Pasa a emitidas las horas pendientes de todos los alumnos inscritos del taller. */
export const emitirHorasTodos = (idTaller: number) => apiClient.post<ResultadoEmitir>(ep.emitirTodos(idTaller));

export const bajaAlumno = (idTaller: number, idEstudiante: number) =>
  apiClient.delete<void>(ep.alumno(idTaller, idEstudiante));

export async function getHorarios(idTaller: number): Promise<HorarioTaller[]> {
  const list = await apiClient.get<HorarioTaller[]>(ep.horarios(idTaller));
  return list.map((h) => ({ ...h, horaInicio: hhmm(h.horaInicio)!, horaFin: hhmm(h.horaFin)! }));
}

export const getInstructoresHabilitados = (idTaller: number) =>
  apiClient.get<InstructorHabilitado[]>(ep.instructores(idTaller));
