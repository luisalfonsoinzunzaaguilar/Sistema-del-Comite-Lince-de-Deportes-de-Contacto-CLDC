import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { FlowerDivider } from '@/shared/components/FlowerDivider';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { SelectField } from '@/shared/components/SelectField';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { useFocusReload } from '@/shared/hooks/useFocusReload';
import { fmtHoras } from '@/features/instructor/format';
import { getFiltros, getPanel } from '../api/comiteApi';
import { BarrasHorizontales } from '../components/BarrasHorizontales';
import { etiquetaPeriodo } from '../format';

export function PanelComite() {
  const filtros = useAsync(getFiltros);
  const [idTaller, setIdTaller] = useState<number | null>(null);
  const [idPeriodo, setIdPeriodo] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);

  // Mientras la persona no elija nada: primer taller y periodo actual (o el más reciente).
  const f = filtros.data;
  const tallerSel = idTaller ?? f?.talleres[0]?.idTaller ?? null;
  const periodoSel = idPeriodo ?? f?.idPeriodoActual ?? f?.periodos[0]?.idPeriodo ?? null;

  const panel = useAsync(
    () => (tallerSel && periodoSel ? getPanel(tallerSel, periodoSel) : Promise.resolve(null)),
    [tallerSel, periodoSel],
  );

  const recargar = async () => {
    await Promise.all([filtros.reload(), panel.reload()]);
  };
  useFocusReload(recargar);

  if (filtros.loading && !f) return <Loading />;
  if (filtros.error && !f) return <ErrorState message={filtros.error} onRetry={filtros.reload} />;
  if (!f) return null;

  const data = panel.data;

  return (
    <>
      <Screen
        onRefresh={recargar}
        refreshing={filtros.loading || panel.loading}
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <Text style={s.title}>Panel del comité</Text>
            <Text style={s.subtitle}>Consulta un taller por periodo</Text>
          </View>
        }
      >
        {f.talleres.length === 0 || f.periodos.length === 0 ? (
          <Text style={s.muted}>Aún no hay talleres o periodos registrados.</Text>
        ) : (
          <>
            <SelectField
              label="Taller"
              value={tallerSel}
              options={f.talleres.map((t) => ({ value: t.idTaller, label: t.nombre }))}
              onChange={setIdTaller}
            />
            <SelectField
              label="Periodo"
              value={periodoSel}
              options={f.periodos.map((p) => ({ value: p.idPeriodo, label: etiquetaPeriodo(p, f.idPeriodoActual) }))}
              onChange={setIdPeriodo}
            />

            {panel.loading ? (
              <ActivityIndicator color={colors.primary} size="large" style={{ marginVertical: 32 }} />
            ) : panel.error ? (
              <ErrorInline message={panel.error} onRetry={panel.reload} />
            ) : data ? (
              <>
                <Card style={s.instructorCard}>
                  <Ionicons name="person-circle-outline" size={34} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.k}>Instructor</Text>
                    <Text style={s.instructor}>{data.instructor ?? 'Sin instructor asignado'}</Text>
                  </View>
                </Card>

                <View style={s.row}>
                  <Stat label="Horas acumuladas" value={fmtHoras(data.horasAcumuladas)} icon="time-outline" />
                  <Stat label="Horas emitidas" value={fmtHoras(data.horasEmitidas)} icon="ribbon-outline" />
                </View>

                <View style={s.row}>
                  <Stat label="Miembros" value={String(data.totalMiembros)} icon="people-outline" />
                  <Stat label="Ganados" value={String(data.miembrosGanados)} icon="arrow-up-circle-outline" />
                  <Stat label="Perdidos" value={String(data.miembrosPerdidos)} icon="arrow-down-circle-outline" />
                </View>

                <BarrasHorizontales titulo="Estudiantes por carrera" datos={data.porCarrera} />
                <BarrasHorizontales titulo="Estudiantes por semestre" datos={data.porSemestre} />
              </>
            ) : null}
          </>
        )}

        <FlowerDivider />
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <Card style={s.stat}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </Card>
  );
}

function ErrorInline({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card style={{ gap: 8, alignItems: 'center' }}>
      <Text style={s.errorText}>{message}</Text>
      <Text style={s.retry} onPress={onRetry}>
        Reintentar
      </Text>
    </Card>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 15, marginBottom: 12 },
  muted: { color: colors.textMuted, fontSize: 15 },
  instructorCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  k: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  instructor: { color: colors.text, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  statValue: { color: colors.primary, fontSize: 24, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  errorText: { color: colors.text, textAlign: 'center' },
  retry: { color: colors.primary, fontWeight: '800' },
});
