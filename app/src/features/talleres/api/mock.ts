import type { ResumenEstudiante, SesionCalendario } from '../types';

export const mockResumen: ResumenEstudiante = {
  estudiante: { nombre: 'Luis Alfonso Inzunza Aguilar', matricula: '24040013', semestre: '3ero' },
  talleres: [{ idTaller: 1, nombre: 'Kendo', instructor: 'Filo Lince', fechaInscripcion: '2026-08-17' }],
  semestre: { emitidas: 16, pendientes: 4, registradas: 20 },
  historico: { emitidas: 16, pendientes: 8, registradas: 24 },
};

export const mockCalendario: SesionCalendario[] = [
  { id: 1, fecha: '2026-11-24', horaInicio: '18:00', horaFin: '20:00', taller: 'Kendo', asistio: true },
  { id: 2, fecha: '2026-11-26', horaInicio: '18:00', horaFin: '20:00', taller: 'Kendo', asistio: false },
  { id: 3, fecha: '2026-12-01', horaInicio: '18:00', horaFin: '20:00', taller: 'Kendo', asistio: null },
  { id: 4, fecha: '2026-12-03', horaInicio: '18:00', horaFin: '20:00', taller: 'Kendo', asistio: null },
];
