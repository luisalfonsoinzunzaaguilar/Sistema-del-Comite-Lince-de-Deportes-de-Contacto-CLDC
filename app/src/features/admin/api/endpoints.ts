// Endpoints del módulo del administrador (api/Controllers/AdminController.cs y los CRUD de catálogo).
// Todos exigen el rol "administrador".
const base = '/api/admin';

export const adminEndpoints = {
  resumen: `${base}/resumen`,
  usuarios: `${base}/usuarios`,
  usuario: (idUsuario: number) => `${base}/usuarios/${idUsuario}`,
  password: (idUsuario: number) => `${base}/usuarios/${idUsuario}/password`,
};
