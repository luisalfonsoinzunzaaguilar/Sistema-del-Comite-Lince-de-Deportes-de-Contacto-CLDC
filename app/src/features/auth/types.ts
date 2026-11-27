import type { Rol } from '@/shared/types/api';

/** Cuerpo de POST /api/auth/login */
export interface LoginRequest {
  login: string; // matrícula (estudiante), teléfono (instructor) o login del comité
  password: string;
}

/** Respuesta exacta de POST /api/auth/login */
export interface LoginResponse {
  token: string;
  expira: string; // ISO UTC
  idUsuario: number;
  rol: Rol;
  idEstudiante: number | null;
  idInstructor: number | null;
}

export interface Session {
  token: string;
  expira: string; // ISO UTC
  rol: Rol;
  login: string;
  idUsuario: number;
  idEstudiante: number | null;
  idInstructor: number | null;
}
