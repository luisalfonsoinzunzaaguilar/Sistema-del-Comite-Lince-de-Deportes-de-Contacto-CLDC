// ---------- Forma exacta del JSON de la API (/api/instructor/*) ----------
export interface InstructorInfo {
  nombre: string;
  numero: string | null;
}

export interface TallerInstructor {
  idTaller: number;
  nombre: string;
  alumnos: number; // inscritos vigentes
}

export interface InstructorResumen {
  instructor: InstructorInfo;
  talleres: TallerInstructor[];
}

export interface SesionInstructor {
  idSesion: number;
  idTaller: number;
  taller: string;
  fecha: string; // yyyy-MM-dd
  horaInicio: string | null; // HH:mm:ss
  horaFin: string | null;
  idHorarioTaller: number | null;
  idInstructor: number | null;
  instructor: string | null;
  asistentes: number;
  inscritos: number;
}

/** El instructor solo ve dos cifras: lo que falta por emitir y lo ya emitido. */
export interface HorasAlumno {
  emitidas: number; // ya incluidas en constancia (Historial_Taller.horas_emitidas)
  pendientes: number; // por emitir = sesiones asistidas − emitidas
}

export interface AlumnoInstructor {
  idEstudiante: number;
  nombre: string;
  matricula: string;
  semestre: string;
  carrera: string;
  fechaInscripcion: string;
  horasSemestre: HorasAlumno;
  horasHistorico: HorasAlumno;
}

export interface AsistenciaAlumno {
  idEstudiante: number;
  nombre: string;
  matricula: string;
  asistio: boolean;
}

export interface EstudianteBusqueda {
  idEstudiante: number;
  nombre: string;
  matricula: string;
  semestre: string;
}

export interface HorarioTaller {
  idHorarioTaller: number;
  idTaller: number;
  horaInicio: string;
  horaFin: string;
  diaSemana: string;
}

export interface InstructorHabilitado {
  idInstructor: number;
  nombre: string;
}

/** Cuerpo de POST /talleres/{id}/sesiones y PUT /sesiones/{id} */
export interface SesionForm {
  fecha: string; // yyyy-MM-dd
  idHorarioTaller: number | null;
  horaInicio: string | null; // HH:mm
  horaFin: string | null;
  idInstructor: number | null;
}

export interface ResultadoEmitir {
  horasEmitidas: number; // horas que se pasaron a emitidas en esta operación
  alumnos: number;
}

export interface Carrera {
  idCarrera: number;
  nombre: string;
}

/** Cuerpo de POST /talleres/{id}/alumnos/nuevo */
export interface NuevoAlumnoForm {
  nombre: string;
  matricula: string;
  idCarrera: number;
  semestre: string;
  password: string;
}
