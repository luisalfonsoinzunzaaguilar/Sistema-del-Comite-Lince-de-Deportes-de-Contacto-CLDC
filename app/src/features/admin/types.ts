import type { Rol } from '@/shared/types/api';

/** GET /api/admin/resumen */
export interface AdminResumen {
  usuariosTotal: number;
  usuariosActivos: number;
  porRol: { rol: string; total: number; activos: number }[];
  registros: { estudiantes: number; instructores: number; talleres: number; carreras: number };
}

/** Cuenta de acceso: GET /api/admin/usuarios */
export interface UsuarioAdmin {
  idUsuario: number;
  login: string;
  rol: Rol;
  idEstudiante: number | null;
  idInstructor: number | null;
  activo: boolean;
  nombre: string | null; // del estudiante o instructor vinculado
}

/** Cuerpo de POST/PUT /api/admin/usuarios (password solo al crear) */
export interface UsuarioForm {
  login: string;
  rol: Rol;
  idEstudiante: number | null;
  idInstructor: number | null;
  activo: boolean;
  password?: string;
}
