import { ApiError } from '@/shared/api/ApiError';

const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hoyISO = () => toISO(new Date());
export const mananaISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toISO(d);
};

export const fmtFecha = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

export const fmtHoras = (n: number) => `${Number(n.toFixed(2))} h`;

export const rango = (ini: string | null, fin: string | null) =>
  ini && fin ? `${ini} – ${fin}` : 'Horario por definir';

export const fechaValida = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && toISO(new Date(s + 'T12:00:00')) === s;

export const horaValida = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

export const mensajeError = (e: unknown) => (e instanceof ApiError ? e.message : 'Ocurrió un error inesperado.');
