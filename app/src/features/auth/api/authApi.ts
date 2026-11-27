import { USE_MOCK_AUTH } from '@/shared/constants/config';
import { httpRequest } from '@/shared/api/httpClient';
import { unwrap } from '@/shared/api/unwrap';
import { ApiError } from '@/shared/api/ApiError';
import type { Rol } from '@/shared/types/api';
import type { LoginRequest, LoginResponse, Session } from '../types';
import { authEndpoints } from './endpoints';

const normalizeRol = (rol: string) => String(rol).toLowerCase() as Rol;

export async function login(req: LoginRequest): Promise<Session> {
  if (USE_MOCK_AUTH) {
    if (!req.login || !req.password) throw new ApiError('Escribe tu usuario y contraseña.', 400);
    return {
      token: 'mock',
      expira: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      rol: 'estudiante',
      login: req.login,
      idUsuario: 1,
      idEstudiante: 1,
      idInstructor: null,
    };
  }

  // El AuthController responde { token, expira, idUsuario, rol, idEstudiante, idInstructor }
  const raw = await httpRequest<unknown>(authEndpoints.login, { method: 'POST', body: req });
  const r = unwrap<LoginResponse>(raw);

  return {
    token: r.token,
    expira: r.expira,
    rol: normalizeRol(r.rol),
    login: req.login,
    idUsuario: r.idUsuario,
    idEstudiante: r.idEstudiante ?? null,
    idInstructor: r.idInstructor ?? null,
  };
}
