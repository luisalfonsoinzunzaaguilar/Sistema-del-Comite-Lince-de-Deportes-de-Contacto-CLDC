import { ApiError } from '@/shared/api/ApiError';

const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Culiacán (America/Mazatlan) está en UTC-7 todo el año (México eliminó el horario de verano en 2022).
 * "Hoy" se calcula con ese desfase fijo y NO con la zona del dispositivo: así coincide con la API
 * (que usa America/Mazatlan) aunque el teléfono o emulador esté en UTC u otra zona.
 */
const OFFSET_CULIACAN_MS = -7 * 60 * 60 * 1000;

export const hoyISO = () => {
  const d = new Date(Date.now() + OFFSET_CULIACAN_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

export const fmtFecha = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

export const fmtFechaLarga = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

export const fmtHoras = (n: number) => `${Number(n.toFixed(2))} h`;

export const rango = (ini: string | null, fin: string | null) =>
  ini && fin ? `${ini} – ${fin}` : 'Horario por definir';

export const fechaValida = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && toISO(new Date(s + 'T12:00:00')) === s;

export const horaValida = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

export const mensajeError = (e: unknown) => (e instanceof ApiError ? e.message : 'Ocurrió un error inesperado.');
