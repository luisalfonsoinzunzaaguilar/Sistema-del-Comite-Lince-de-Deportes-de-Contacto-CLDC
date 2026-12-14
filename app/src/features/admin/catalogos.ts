import { apiClient } from '@/shared/api/apiClient';
import { fmtFecha } from './format';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Item = Record<string, any>;

export type TipoCatalogo =
  | 'talleres'
  | 'carreras'
  | 'periodos'
  | 'instructores'
  | 'estudiantes'
  | 'horarios'
  | 'asignaciones';

export type Campo =
  | { tipo: 'texto'; key: string; label: string; placeholder?: string; teclado?: 'default' | 'number-pad' | 'phone-pad'; opcional?: boolean; patron?: RegExp; errorPatron?: string }
  | { tipo: 'bool'; key: string; label: string }
  | { tipo: 'fecha'; key: string; label: string }
  | { tipo: 'hora'; key: string; label: string }
  | { tipo: 'opciones'; key: string; label: string; opciones: string[] }
  | { tipo: 'ref'; key: string; label: string; ref: TipoCatalogo };

/** Referencias ya cargadas (talleres, carreras, ...) para poner nombres en las listas. */
export type Refs = Partial<Record<TipoCatalogo, Item[]>>;

export interface Catalogo {
  tipo: TipoCatalogo;
  titulo: string;
  nuevo: string; // texto del botón: "Nuevo taller"
  singular: string; // "el taller" (para los mensajes)
  ruta: string;
  campos: Campo[];
  /** false = solo se crea y se elimina (no tiene PUT en la API). */
  editable: boolean;
  nota?: string;
  /** Catálogos que se cargan junto con éste para mostrar nombres. */
  refs: TipoCatalogo[];
  llave: (i: Item) => string;
  etiqueta: (i: Item, refs: Refs) => string;
  detalle?: (i: Item, refs: Refs) => string | null;
  inactivo?: (i: Item) => boolean;
}

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const SEMESTRES = ['1ero', '2ndo', '3ero', '4to', '5to', '6to', '7mo', '8vo', 'Postgrado'];

const buscar = (refs: Refs, tipo: TipoCatalogo, key: string, id: unknown) =>
  refs[tipo]?.find((x) => x[key] === id);

const hhmm = (t: unknown) => String(t ?? '').slice(0, 5);

export const CATALOGOS: Record<TipoCatalogo, Catalogo> = {
  talleres: {
    tipo: 'talleres',
    titulo: 'Talleres',
    nuevo: 'Nuevo taller',
    singular: 'el taller',
    ruta: '/api/talleres',
    editable: true,
    refs: [],
    campos: [
      { tipo: 'texto', key: 'nombre', label: 'Nombre', placeholder: 'Nombre del taller' },
      { tipo: 'bool', key: 'activo', label: 'Activo' },
    ],
    llave: (i) => String(i.idTaller),
    etiqueta: (i) => i.nombre,
    inactivo: (i) => !i.activo,
  },
  carreras: {
    tipo: 'carreras',
    titulo: 'Carreras',
    nuevo: 'Nueva carrera',
    singular: 'la carrera',
    ruta: '/api/carreras',
    editable: true,
    refs: [],
    campos: [
      { tipo: 'texto', key: 'nombre', label: 'Nombre', placeholder: 'Nombre de la carrera' },
      { tipo: 'bool', key: 'activo', label: 'Activa' },
    ],
    llave: (i) => String(i.idCarrera),
    etiqueta: (i) => i.nombre,
    inactivo: (i) => !i.activo,
  },
  periodos: {
    tipo: 'periodos',
    titulo: 'Periodos',
    nuevo: 'Nuevo periodo',
    singular: 'el periodo',
    ruta: '/api/periodos',
    editable: true,
    refs: [],
    campos: [
      { tipo: 'fecha', key: 'fechaInicio', label: 'Fecha de inicio (AAAA-MM-DD)' },
      { tipo: 'fecha', key: 'fechaFin', label: 'Fecha de fin (AAAA-MM-DD)' },
      { tipo: 'bool', key: 'activo', label: 'Activo' },
    ],
    llave: (i) => String(i.idPeriodo),
    etiqueta: (i) => `${fmtFecha(i.fechaInicio)} – ${fmtFecha(i.fechaFin)}`,
    inactivo: (i) => !i.activo,
  },
  instructores: {
    tipo: 'instructores',
    titulo: 'Instructores',
    nuevo: 'Nuevo instructor',
    singular: 'el instructor',
    ruta: '/api/instructores',
    editable: true,
    nota: 'Para que pueda iniciar sesión, crea su cuenta en la pestaña Usuarios (rol Instructor).',
    refs: [],
    campos: [
      { tipo: 'texto', key: 'nombre', label: 'Nombre', placeholder: 'Nombre completo' },
      {
        tipo: 'texto', key: 'numero', label: 'Teléfono (formato internacional, opcional)', placeholder: '+526671234567',
        teclado: 'phone-pad', opcional: true, patron: /^\+[1-9]\d{1,14}$/, errorPatron: 'El teléfono debe tener formato internacional, por ejemplo +526671234567.',
      },
      { tipo: 'bool', key: 'activo', label: 'Activo' },
    ],
    llave: (i) => String(i.idInstructor),
    etiqueta: (i) => i.nombre,
    detalle: (i) => i.numero ?? null,
    inactivo: (i) => !i.activo,
  },
  estudiantes: {
    tipo: 'estudiantes',
    titulo: 'Estudiantes',
    nuevo: 'Nuevo estudiante',
    singular: 'el estudiante',
    ruta: '/api/estudiantes',
    editable: true,
    nota: 'Esto solo crea el registro. Para que pueda iniciar sesión, crea su cuenta en la pestaña Usuarios (rol Estudiante).',
    refs: ['carreras'],
    campos: [
      { tipo: 'texto', key: 'nombre', label: 'Nombre', placeholder: 'Nombre completo' },
      {
        tipo: 'texto', key: 'matricula', label: 'Matrícula (8 dígitos)', placeholder: '24040013', teclado: 'number-pad',
        patron: /^[0-9]{8}$/, errorPatron: 'La matrícula debe tener exactamente 8 dígitos.',
      },
      { tipo: 'ref', key: 'idCarrera', label: 'Carrera', ref: 'carreras' },
      { tipo: 'opciones', key: 'semestre', label: 'Semestre', opciones: SEMESTRES },
    ],
    llave: (i) => String(i.idEstudiante),
    etiqueta: (i) => i.nombre,
    detalle: (i, refs) =>
      [i.matricula, buscar(refs, 'carreras', 'idCarrera', i.idCarrera)?.nombre, i.semestre].filter(Boolean).join(' · '),
  },
  horarios: {
    tipo: 'horarios',
    titulo: 'Horarios de taller',
    nuevo: 'Nuevo horario',
    singular: 'el horario',
    ruta: '/api/horarios-taller',
    editable: true,
    refs: ['talleres'],
    campos: [
      { tipo: 'ref', key: 'idTaller', label: 'Taller', ref: 'talleres' },
      { tipo: 'opciones', key: 'diaSemana', label: 'Día', opciones: DIAS },
      { tipo: 'hora', key: 'horaInicio', label: 'Hora de inicio (HH:mm)' },
      { tipo: 'hora', key: 'horaFin', label: 'Hora de fin (HH:mm)' },
    ],
    llave: (i) => String(i.idHorarioTaller),
    etiqueta: (i, refs) => buscar(refs, 'talleres', 'idTaller', i.idTaller)?.nombre ?? `Taller ${i.idTaller}`,
    detalle: (i) => `${i.diaSemana} ${hhmm(i.horaInicio)} – ${hhmm(i.horaFin)}`,
  },
  asignaciones: {
    tipo: 'asignaciones',
    titulo: 'Instructor por periodo',
    nuevo: 'Nueva asignación',
    singular: 'la asignación',
    ruta: '/api/taller-periodo',
    editable: false,
    nota: 'Asigna un instructor a un taller en un periodo. No se edita: elimínala y crea otra.',
    refs: ['talleres', 'instructores', 'periodos'],
    campos: [
      { tipo: 'ref', key: 'idPeriodo', label: 'Periodo', ref: 'periodos' },
      { tipo: 'ref', key: 'idTaller', label: 'Taller', ref: 'talleres' },
      { tipo: 'ref', key: 'idInstructor', label: 'Instructor', ref: 'instructores' },
    ],
    llave: (i) => `${i.idPeriodo}/${i.idTaller}/${i.idInstructor}`,
    etiqueta: (i, refs) => buscar(refs, 'talleres', 'idTaller', i.idTaller)?.nombre ?? `Taller ${i.idTaller}`,
    detalle: (i, refs) => {
      const p = buscar(refs, 'periodos', 'idPeriodo', i.idPeriodo);
      const ins = buscar(refs, 'instructores', 'idInstructor', i.idInstructor)?.nombre ?? `Instructor ${i.idInstructor}`;
      return `${ins} · ${p ? CATALOGOS.periodos.etiqueta(p, refs) : `Periodo ${i.idPeriodo}`}`;
    },
  },
};

export const LISTA_CATALOGOS = Object.values(CATALOGOS);

export const esTipoCatalogo = (v: unknown): v is TipoCatalogo => typeof v === 'string' && v in CATALOGOS;

/** Id (clave numérica) de cada catálogo, para armar las opciones de los campos "ref". */
export const ID_KEY: Record<TipoCatalogo, string> = {
  talleres: 'idTaller',
  carreras: 'idCarrera',
  periodos: 'idPeriodo',
  instructores: 'idInstructor',
  estudiantes: 'idEstudiante',
  horarios: 'idHorarioTaller',
  asignaciones: '',
};

// ----- Llamadas a la API -----

export const listarCatalogo = (tipo: TipoCatalogo) => apiClient.get<Item[]>(CATALOGOS[tipo].ruta);

/** Lista un catálogo junto con los catálogos que necesita para mostrar nombres. */
export async function cargarCatalogo(tipo: TipoCatalogo): Promise<{ tipo: TipoCatalogo; items: Item[]; refs: Refs }> {
  const cat = CATALOGOS[tipo];
  const [items, ...listas] = await Promise.all([listarCatalogo(tipo), ...cat.refs.map(listarCatalogo)]);
  const refs: Refs = {};
  cat.refs.forEach((r, n) => {
    refs[r] = listas[n];
  });
  return { tipo, items, refs };
}

export const getItem = (tipo: TipoCatalogo, llave: string) =>
  apiClient.get<Item>(`${CATALOGOS[tipo].ruta}/${llave}`);

export const crearItem = (tipo: TipoCatalogo, body: Item) => apiClient.post<Item>(CATALOGOS[tipo].ruta, body);

export const editarItem = (tipo: TipoCatalogo, llave: string, body: Item) =>
  apiClient.put<Item>(`${CATALOGOS[tipo].ruta}/${llave}`, body);

export const eliminarItem = (tipo: TipoCatalogo, llave: string) =>
  apiClient.delete<void>(`${CATALOGOS[tipo].ruta}/${llave}`);
