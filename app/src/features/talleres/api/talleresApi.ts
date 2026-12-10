import { USE_MOCK_DATA } from '@/shared/constants/config';
import { apiClient } from '@/shared/api/apiClient';
import type { HorasTaller, ResumenEstudiante, SesionApi, SesionCalendario } from '../types';
import { talleresEndpoints } from './endpoints';
import { mockCalendario, mockHoras, mockResumen } from './mock';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);
const dia = (f: string) => f.slice(0, 10);

export async function getMiResumen(): Promise<ResumenEstudiante> {
  if (USE_MOCK_DATA) {
    await wait(400);
    return mockResumen;
  }
  const r = await apiClient.get<ResumenEstudiante>(talleresEndpoints.miResumen);
  return {
    estudiante: { ...r.estudiante, fechaInscripcion: r.estudiante.fechaInscripcion ? dia(r.estudiante.fechaInscripcion) : null },
    talleres: r.talleres.map((t) => ({ ...t, fechaInscripcion: dia(t.fechaInscripcion) })),
  };
}

/** Horas de un solo taller; con idTaller = null son las de todos los talleres juntos ("Comité Lince"). */
export async function getMisHoras(idTaller: number | null): Promise<HorasTaller> {
  if (USE_MOCK_DATA) {
    await wait(400);
    return mockHoras;
  }
  const r = await apiClient.get<HorasTaller>(talleresEndpoints.miHoras(idTaller));
  return { ...r, fechaInscripcion: dia(r.fechaInscripcion) };
}

/** Sesiones de un solo taller; con idTaller = null, las de todos los talleres en los que está inscrito. */
export async function getMiCalendario(idTaller: number | null): Promise<SesionCalendario[]> {
  if (USE_MOCK_DATA) {
    await wait(400);
    return mockCalendario;
  }
  const sesiones = await apiClient.get<SesionApi[]>(talleresEndpoints.miCalendario(idTaller));
  return sesiones.map((s) => ({
    id: s.idSesion,
    fecha: dia(s.fecha),
    horaInicio: hhmm(s.horaInicio),
    horaFin: hhmm(s.horaFin),
    taller: s.taller,
    asistio: s.asistio,
  }));
}
