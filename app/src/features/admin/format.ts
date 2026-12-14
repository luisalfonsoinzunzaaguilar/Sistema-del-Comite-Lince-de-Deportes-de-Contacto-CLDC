import type { Rol } from '@/shared/types/api';

export const ROL_LABEL: Record<Rol, string> = {
  administrador: 'Administrador',
  comite: 'Comité',
  instructor: 'Instructor',
  estudiante: 'Estudiante',
};

export const ROLES_OPCIONES = (Object.keys(ROL_LABEL) as Rol[]).map((value) => ({ value, label: ROL_LABEL[value] }));

/** yyyy-MM-dd (o ISO) -> dd/MM/yyyy */
export const fmtFecha = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

/** Fecha válida en formato yyyy-MM-dd (rechaza 2026-02-31). */
export const fechaValida = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
