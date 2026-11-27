import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Session } from '../types';

const KEY = 'cldc.session';

// En web SecureStore no existe; se cae a localStorage solo para desarrollo.
async function setItem(k: string, v: string) {
  if (Platform.OS === 'web') return void localStorage.setItem(k, v);
  await SecureStore.setItemAsync(k, v);
}
async function getItem(k: string) {
  if (Platform.OS === 'web') return localStorage.getItem(k);
  return SecureStore.getItemAsync(k);
}
async function delItem(k: string) {
  if (Platform.OS === 'web') return void localStorage.removeItem(k);
  await SecureStore.deleteItemAsync(k);
}

/** La API manda la fecha con 7 decimales de segundo; se recorta a milisegundos para parsearla en Hermes. */
function isExpired(expira?: string) {
  if (!expira) return true;
  const t = Date.parse(expira.replace(/(\.\d{3})\d+/, '$1'));
  return Number.isNaN(t) || t <= Date.now();
}

export async function saveSession(s: Session) {
  await setItem(KEY, JSON.stringify(s));
}

/** Devuelve la sesión guardada o null si no hay, está dañada o el token ya expiró. */
export async function getSession(): Promise<Session | null> {
  const raw = await getItem(KEY);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as Session;
    if (isExpired(s.expira)) {
      await delItem(KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export async function getToken() {
  return (await getSession())?.token ?? null;
}

export async function clearSession() {
  await delItem(KEY);
}
