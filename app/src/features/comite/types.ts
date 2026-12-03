// ---------- Forma exacta del JSON de la API (/api/comite/*) ----------
export interface TallerComite {
  idTaller: number;
  nombre: string;
}

export interface PeriodoComite {
  idPeriodo: number;
  fechaInicio: string; // yyyy-MM-dd
  fechaFin: string;
  activo: boolean;
}

export interface FiltrosComite {
  talleres: TallerComite[];
  periodos: PeriodoComite[];
  idPeriodoActual: number | null;
}

export interface Barra {
  etiqueta: string;
  cantidad: number;
}

export interface PanelComiteData {
  taller: TallerComite;
  periodo: PeriodoComite;
  instructor: string | null;
  horasAcumuladas: number;
  horasEmitidas: number;
  totalMiembros: number;
  miembrosGanados: number;
  miembrosPerdidos: number;
  porCarrera: Barra[];
  porSemestre: Barra[];
}

export interface SesionComite {
  idSesion: number;
  idTaller: number;
  taller: string;
  fecha: string; // yyyy-MM-dd
  horaInicio: string | null; // la API manda HH:mm:ss; la app lo deja en HH:mm
  horaFin: string | null;
  instructor: string | null;
  asistentes: number;
}

export interface AlumnoSesionComite {
  idEstudiante: number;
  nombre: string;
  matricula: string;
  semestre: string;
  carrera: string;
}

export interface SesionComiteDetalle extends SesionComite {
  instructorNumero: string | null;
  duracionHoras: number | null;
  alumnos: AlumnoSesionComite[];
}
