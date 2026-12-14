import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BackLink } from '@/shared/components/BackLink';
import { HeaderBar } from '@/shared/components/HeaderBar';
import { Screen } from '@/shared/components/Screen';
import { ErrorState, Loading } from '@/shared/components/ScreenState';
import { SelectField } from '@/shared/components/SelectField';
import { UserMenu } from '@/shared/components/UserMenu';
import { colors, radius } from '@/shared/constants/theme';
import { useAsync } from '@/shared/hooks/useAsync';
import { horaValida, mensajeError } from '@/features/instructor/format';
import {
  CATALOGOS, ID_KEY, crearItem, editarItem, esTipoCatalogo, getItem, listarCatalogo,
  type Campo as CampoDef, type Item, type Refs, type TipoCatalogo,
} from '../catalogos';
import { Campo, f, Interruptor } from '../components/FormBits';
import { fechaValida } from '../format';

type Valor = string | number | boolean | null;

const valorInicial = (c: CampoDef, item?: Item | null): Valor => {
  const v = item?.[c.key];
  switch (c.tipo) {
    case 'bool': return item ? !!v : true;
    case 'ref': return typeof v === 'number' ? v : null;
    case 'fecha': return v ? String(v).slice(0, 10) : '';
    case 'hora': return v ? String(v).slice(0, 5) : '';
    case 'opciones': return v ? String(v) : null;
    default: return v == null ? '' : String(v);
  }
};

/** Alta y edición genérica de un catálogo (?tipo=, y ?llave= para editar). Los campos salen de catalogos.ts. */
export function CatalogoFormScreen() {
  const { tipo: rawTipo, llave } = useLocalSearchParams<{ tipo: string; llave?: string }>();
  if (!esTipoCatalogo(rawTipo)) return <ErrorState message="Catálogo desconocido." onRetry={() => router.back()} />;
  return <Formulario tipo={rawTipo} llave={llave ?? null} />;
}

function Formulario({ tipo, llave }: { tipo: TipoCatalogo; llave: string | null }) {
  const cat = CATALOGOS[tipo];
  const editando = llave !== null;

  const existente = useAsync(async () => (llave ? getItem(tipo, llave) : null), [tipo, llave]);
  const refs = useAsync(async () => {
    const out: Refs = {};
    const tipos = [...new Set(cat.campos.flatMap((c) => (c.tipo === 'ref' ? [c.ref] : [])))];
    const listas = await Promise.all(tipos.map(listarCatalogo));
    tipos.forEach((t, n) => {
      out[t] = listas[n];
    });
    return out;
  }, [tipo]);

  const [valores, setValores] = useState<Record<string, Valor>>(() =>
    Object.fromEntries(cat.campos.map((c) => [c.key, valorInicial(c, null)])),
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (existente.data) setValores(Object.fromEntries(cat.campos.map((c) => [c.key, valorInicial(c, existente.data)])));
  }, [existente.data, cat]);

  const set = (key: string, v: Valor) => setValores((p) => ({ ...p, [key]: v }));

  /** Valida y arma el cuerpo que espera la API. Devuelve el mensaje de error o el cuerpo. */
  const armar = (): { error: string } | { body: Item } => {
    const body: Item = {};
    for (const c of cat.campos) {
      const v = valores[c.key];
      switch (c.tipo) {
        case 'texto': {
          const t = String(v ?? '').trim();
          if (!t && !c.opcional) return { error: `Escribe: ${c.label}.` };
          if (t && c.patron && !c.patron.test(t)) return { error: c.errorPatron ?? `${c.label} no es válido.` };
          body[c.key] = t || null;
          break;
        }
        case 'bool':
          body[c.key] = !!v;
          break;
        case 'fecha':
          if (!fechaValida(String(v ?? ''))) return { error: `Fecha no válida en "${c.label}". Usa AAAA-MM-DD.` };
          body[c.key] = v;
          break;
        case 'hora':
          if (!horaValida(String(v ?? ''))) return { error: `Hora no válida en "${c.label}". Usa HH:mm (24 horas).` };
          body[c.key] = `${v}:00`; // la API espera HH:mm:ss
          break;
        case 'opciones':
        case 'ref':
          if (v === null || v === '') return { error: `Elige: ${c.label}.` };
          body[c.key] = v;
          break;
      }
    }
    if (tipo === 'periodos' && String(body.fechaFin) < String(body.fechaInicio))
      return { error: 'La fecha de fin no puede ser anterior a la de inicio.' };
    if (tipo === 'horarios' && String(body.horaFin) <= String(body.horaInicio))
      return { error: 'La hora de fin debe ser posterior a la de inicio.' };
    return { body };
  };

  const guardar = async () => {
    const r = armar();
    if ('error' in r) {
      setError(r.error);
      return;
    }
    setError(null);
    setGuardando(true);
    try {
      if (editando) await editarItem(tipo, llave!, r.body);
      else await crearItem(tipo, r.body);
      router.back();
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  if ((editando && existente.loading && !existente.data) || (refs.loading && !refs.data)) return <Loading />;
  if (existente.error) return <ErrorState message={existente.error} onRetry={existente.reload} />;
  if (refs.error) return <ErrorState message={refs.error} onRetry={refs.reload} />;

  return (
    <>
      <Screen
        header={
          <View>
            <HeaderBar onMenu={() => setMenu(true)} />
            <BackLink label="Volver" />
            <Text style={f.title}>{editando ? `Editar: ${cat.titulo}` : cat.nuevo}</Text>
            {cat.nota && <Text style={f.subtitle}>{cat.nota}</Text>}
          </View>
        }
      >
        {cat.campos.map((c) => {
          switch (c.tipo) {
            case 'bool':
              return <Interruptor key={c.key} label={c.label} value={!!valores[c.key]} onChange={(v) => set(c.key, v)} />;
            case 'opciones':
              return (
                <SelectField
                  key={c.key}
                  label={c.label}
                  options={c.opciones.map((o) => ({ value: o, label: o }))}
                  value={(valores[c.key] as string | null) ?? null}
                  onChange={(v) => set(c.key, v)}
                />
              );
            case 'ref': {
              const idKey = ID_KEY[c.ref];
              const lista = refs.data?.[c.ref] ?? [];
              return (
                <SelectField
                  key={c.key}
                  label={c.label}
                  options={lista.map((x) => ({ value: x[idKey] as number, label: CATALOGOS[c.ref].etiqueta(x, {}) }))}
                  value={(valores[c.key] as number | null) ?? null}
                  onChange={(v) => set(c.key, v)}
                />
              );
            }
            default:
              return (
                <Campo key={c.key} label={c.label}>
                  <TextInput
                    style={f.input}
                    value={String(valores[c.key] ?? '')}
                    onChangeText={(t) => set(c.key, c.tipo === 'texto' && c.teclado === 'number-pad' ? t.replace(/\D/g, '') : t)}
                    placeholder={c.tipo === 'texto' ? c.placeholder : c.tipo === 'fecha' ? '2026-08-17' : '16:00'}
                    placeholderTextColor={colors.textMuted}
                    keyboardType={c.tipo === 'texto' ? (c.teclado ?? 'default') : 'numbers-and-punctuation'}
                    autoCapitalize={c.tipo === 'texto' && !c.teclado ? 'words' : 'none'}
                    autoCorrect={false}
                  />
                </Campo>
              );
          }
        })}

        {error && <Text style={f.error}>{error}</Text>}

        <Pressable style={[s.btn, guardando && s.disabled]} onPress={guardar} disabled={guardando}>
          <Text style={s.btnText}>{guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear'}</Text>
        </Pressable>
      </Screen>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  btn: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingVertical: 13, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  disabled: { opacity: 0.6 },
});
