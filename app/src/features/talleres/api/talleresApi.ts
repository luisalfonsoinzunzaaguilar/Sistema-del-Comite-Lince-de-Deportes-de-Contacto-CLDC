import { USE_MOCK_DATA } from '@/shared/constants/config';
import { apiClient } from '@/shared/api/apiClient';
import type { Horas, HorasApi, MiResumenApi, ResumenEstudiante, SesionApi, SesionCalendario } from '../types';
import { talleresEndpoints } from './endpoints';
import { mockCalendario, mockResumen } from './mock';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** La API guarda horas emitidas y registradas; "pendientes" = registradas que aún no se emiten. */
const toHoras = (h: HorasApi): Horas => ({
  emitidas: h.emitidas,
  registradas: h.registradas,
  pendientes: Math.max(h.registradas - h.emitidas, 0),
});

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);

export async function getMiResumen(): Promise<ResumenEstudiante> {
  if (USE_MOCK_DATA) {
    await wait(400);
    return mockResumen;
  }
  const r = await apiClient.get<MiResumenApi>(talleresEndpoints.miResumen);
  return {
    estudiante: r.estudiante,
    talleres: r.talleres,
    semestre: toHoras(r.horasSemestre),
    historico: toHoras(r.horasHistorico),
  };
}

export async function getMiCalendario(): Promise<SesionCalendario[]> {
  if (USE_MOCK_DATA) {
    await wait(400);
    return mockCalendario;
  }
  const sesiones = await apiClient.get<SesionApi[]>(talleresEndpoints.miCalendario);
  return sesiones.map((s) => ({
    id: s.idSesion,
    fecha: s.fecha.slice(0, 10),
    horaInicio: hhmm(s.horaInicio),
    horaFin: hhmm(s.horaFin),
    taller: s.taller,
    asistio: s.asistio,
  }));
}
