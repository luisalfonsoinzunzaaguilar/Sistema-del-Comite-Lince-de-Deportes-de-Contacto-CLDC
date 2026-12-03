import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { CalendarioMes } from '@/shared/components/CalendarioMes';
import { colors } from '@/shared/constants/theme';
import { fmtFecha, hoyISO } from '@/features/instructor/format';

interface Props<T extends { fecha: string; horaInicio: string | null }> {
  /** Todas las sesiones (cualquier mes). La navegación entre meses es local. */
  sesiones: T[];
  keyOf: (x: T) => string | number;
  /** Cómo se dibuja cada sesión en el desglose del día seleccionado. */
  renderSesion: (x: T) => ReactNode;
}

/**
 * Calendario mensual con las sesiones ya cargadas: abre en el mes y día actual, marca con un punto
 * los días con sesiones y, al tocar un día, desglosa sus sesiones debajo.
 * Se usa dentro de <Screen> (devuelve varios bloques que Screen separa).
 */
export function CalendarioSesiones<T extends { fecha: string; horaInicio: string | null }>({
  sesiones,
  keyOf,
  renderSesion,
}: Props<T>) {
  const hoy = hoyISO();
  const [vista, setVista] = useState({ anio: Number(hoy.slice(0, 4)), mes: Number(hoy.slice(5, 7)) });
  const [dia, setDia] = useState<string | null>(hoy);

  const diasConSesion = useMemo(() => new Set(sesiones.map((x) => x.fecha)), [sesiones]);

  const cambiarMes = (delta: -1 | 1) => {
    const d = new Date(vista.anio, vista.mes - 1 + delta, 1);
    const anio = d.getFullYear();
    const mes = d.getMonth() + 1;
    setVista({ anio, mes });
    // En el mes actual se vuelve a seleccionar hoy; en otro mes, la persona elige el día.
    setDia(anio === Number(hoy.slice(0, 4)) && mes === Number(hoy.slice(5, 7)) ? hoy : null);
  };

  const delDia = dia
    ? sesiones
        .filter((x) => x.fecha === dia)
        .sort((a, b) => (a.horaInicio ?? '99:99').localeCompare(b.horaInicio ?? '99:99'))
    : [];

  return (
    <>
      <CalendarioMes
        anio={vista.anio}
        mes={vista.mes}
        hoy={hoy}
        seleccionado={dia}
        diasConSesion={diasConSesion}
        cargando={false}
        onMes={cambiarMes}
        onSelect={setDia}
      />

      {dia ? (
        <>
          <Text style={s.section}>{fmtFecha(dia)}</Text>
          {delDia.length === 0 ? (
            <Text style={s.muted}>{dia > hoy ? 'No hay sesiones programadas este día.' : 'No hubo sesiones este día.'}</Text>
          ) : (
            delDia.map((x) => <FragmentKey key={keyOf(x)}>{renderSesion(x)}</FragmentKey>)
          )}
        </>
      ) : (
        <Text style={s.muted}>Elige un día para ver sus sesiones.</Text>
      )}
    </>
  );
}

const FragmentKey = ({ children }: { children: ReactNode }) => <>{children}</>;

const s = StyleSheet.create({
  section: { fontSize: 16, fontWeight: '800', color: colors.text, textTransform: 'capitalize' },
  muted: { color: colors.textMuted, fontSize: 15 },
});
