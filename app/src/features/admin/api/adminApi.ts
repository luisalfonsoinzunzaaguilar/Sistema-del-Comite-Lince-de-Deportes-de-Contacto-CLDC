import { apiClient } from '@/shared/api/apiClient';
import type { AdminResumen, UsuarioAdmin, UsuarioForm } from '../types';
import { adminEndpoints as ep } from './endpoints';

export const getAdminResumen = () => apiClient.get<AdminResumen>(ep.resumen);

export const getUsuarios = () => apiClient.get<UsuarioAdmin[]>(ep.usuarios);

export const getUsuario = (idUsuario: number) => apiClient.get<UsuarioAdmin>(ep.usuario(idUsuario));

export const crearUsuario = (form: UsuarioForm) => apiClient.post<UsuarioAdmin>(ep.usuarios, form);

export const editarUsuario = (idUsuario: number, form: UsuarioForm) =>
  apiClient.put<UsuarioAdmin>(ep.usuario(idUsuario), form);

export const cambiarPassword = (idUsuario: number, password: string) =>
  apiClient.put<void>(ep.password(idUsuario), { password });

export const eliminarUsuario = (idUsuario: number) => apiClient.delete<void>(ep.usuario(idUsuario));
