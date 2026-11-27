// ---------- Forma exacta del JSON de la API (GET /api/mi/resumen y /api/mi/calendario) ----------
export interface HorasApi {
  emitidas: number; // Historial_Taller.horas_emitidas (suma)
  registradas: number; // Historial_Taller.horas_registradas (suma)
}

export interface MiEstudiante {
  nombre: string;
  matricula: string;
  semestre: string;
}

export interface TallerInscrito {
  idTaller: number;
  nombre: string;
  instructor: string | null; // instructor(es) del taller en el periodo activo
  fechaInscripcion: string; // Inscripcion.fecha_inicio, yyyy-MM-dd
}

export interface MiResumenApi {
  estudiante: MiEstudiante;
  talleres: TallerInscrito[];
  horasSemestre: HorasApi; // periodo activo
  horasHistorico: HorasApi; // todos los periodos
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

// ---------- Modelos que usan las pantallas ----------
export interface Horas {
  emitidas: number;
  pendientes: number; // calculado en la app: registradas - emitidas (mínimo 0)
  registradas: number;
}

export interface ResumenEstudiante {
  estudiante: MiEstudiante;
  talleres: TallerInscrito[];
  semestre: Horas;
  historico: Horas;
}

export interface SesionCalendario {
  id: number;
  fecha: string;
  horaInicio: string | null; // HH:mm
  horaFin: string | null;
  taller: string;
  asistio: boolean | null;
}
