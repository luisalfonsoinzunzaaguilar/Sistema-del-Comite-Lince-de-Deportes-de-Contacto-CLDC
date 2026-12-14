/** Valores exactos del campo "rol" que devuelve la API (columna usuario.rol). */
export type Rol = 'estudiante' | 'instructor' | 'comite' | 'administrador';

/** Errores de la API: ProblemDetails de ASP.NET y { mensaje } del login. */
export interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
  mensaje?: string;
}
