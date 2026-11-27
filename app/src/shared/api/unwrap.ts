/**
 * La API devuelve JSON directo. Si algún día se envuelve en { data: ... }
 * (o { items: [...] }), este es el único lugar que hay que tocar.
 */
export function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const p = payload as Record<string, unknown>;
    if ('data' in p) return p.data as T;
    if ('items' in p) return p.items as T;
  }
  return payload as T;
}
