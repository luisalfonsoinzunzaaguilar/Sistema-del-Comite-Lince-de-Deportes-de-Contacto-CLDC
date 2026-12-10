// ---------- Forma exacta del JSON de la API (GET /api/mi/*) ----------
export interface MiEstudiante {
  nombre: string;
  matricula: string;
  semestre: string;
  carrera: string;
  fechaInscripcion: string | null; // la inscripción más antigua de todas las que tiene, yyyy-MM-dd
}

export interface TallerInscrito {
  idTaller: number;
  nombre: string;
  instructor: string | null; // instructor(es) del taller en el periodo activo
  fechaInscripcion: string; // la inscripción más antigua en ese taller, yyyy-MM-dd
}

/** GET /api/mi/resumen */
export interface ResumenEstudiante {
  estudiante: MiEstudiante;
  talleres: TallerInscrito[];
}

export interface Horas {
  acumuladas: number; // sesiones asistidas − emitidas (lo que aún no se emite)
  pendientesRegistrar: number; // emitidas − registradas
  registradas: number;
}

/** GET /api/mi/horas?idTaller= (sin idTaller: todos los talleres juntos) */
export interface HorasTaller {
  fechaInscripcion: string; // yyyy-MM-dd
  semestre: Horas;
  historico: Horas;
}

export interface SesionApi {
  idSesion: number;
  idTaller: number;
  taller: string;
  fecha: string; // yyyy-MM-dd
  horaInicio: string | null; // HH:mm:ss
  horaFin: string | null;
  asistio: boolean | null; // null = la sesión aún no ocurre
}

export interface SesionCalendario {
  id: number;
  fecha: string;
  horaInicio: string | null; // HH:mm
  horaFin: string | null;
  taller: string;
  asistio: boolean | null;
}
