import type { PeriodoComite } from './types';

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

/** "2026-08-10" -> "ago 2026" (sin usar Date, para no depender de zonas horarias). */
const mesAnio = (iso: string) => `${MESES_CORTOS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

/** "ago 2026 – dic 2026", con "(actual)" si es el periodo actual. */
export const etiquetaPeriodo = (p: PeriodoComite, idActual: number | null) =>
  `${mesAnio(p.fechaInicio)} – ${mesAnio(p.fechaFin)}${p.idPeriodo === idActual ? ' (actual)' : ''}`;
