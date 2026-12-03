import { apiClient } from '@/shared/api/apiClient';
import type { FiltrosComite, PanelComiteData, PeriodoComite, SesionComite, SesionComiteDetalle } from '../types';
import { comiteEndpoints as ep } from './endpoints';

/** La API devuelve HH:mm:ss; la app trabaja con HH:mm. */
const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);
const dia = (iso: string) => iso.slice(0, 10);

const normalizePeriodo = (p: PeriodoComite): PeriodoComite => ({
  ...p,
  fechaInicio: dia(p.fechaInicio),
  fechaFin: dia(p.fechaFin),
});

const normalizeSesion = <T extends SesionComite>(s: T): T => ({
  ...s,
  fecha: dia(s.fecha),
  horaInicio: hhmm(s.horaInicio),
  horaFin: hhmm(s.horaFin),
});

export async function getFiltros(): Promise<FiltrosComite> {
  const f = await apiClient.get<FiltrosComite>(ep.filtros);
  return { ...f, periodos: f.periodos.map(normalizePeriodo) };
}

export async function getPanel(idTaller: number, idPeriodo: number): Promise<PanelComiteData> {
  const p = await apiClient.get<PanelComiteData>(ep.panel(idTaller, idPeriodo));
  return { ...p, periodo: normalizePeriodo(p.periodo) };
}

export async function getSesionesMes(anio: number, mes: number): Promise<SesionComite[]> {
  const list = await apiClient.get<SesionComite[]>(ep.sesiones(anio, mes));
  return list.map(normalizeSesion);
}

export async function getSesionDetalle(idSesion: number): Promise<SesionComiteDetalle> {
  return normalizeSesion(await apiClient.get<SesionComiteDetalle>(ep.sesion(idSesion)));
}
