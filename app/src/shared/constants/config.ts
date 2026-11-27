import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 5080; // Properties/launchSettings.json de la API

/**
 * URL base de la API.
 * 1) Si EXPO_PUBLIC_API_URL está en .env, se usa tal cual (producción, túnel, otra IP).
 * 2) Si no, en desarrollo se toma la IP de la PC desde el servidor de Expo (la misma
 *    que ves en el QR), así no hay que escribir la IPv4 a mano.
 * 3) Último recurso: emulador Android (10.0.2.2) o localhost.
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const hostUri = Constants.expoConfig?.hostUri; // p. ej. "192.168.1.50:8081"
  const host = hostUri?.split(':')[0];
  if (host && !host.endsWith('.exp.direct')) return `http://${host}:${API_PORT}`;

  return `http://${Platform.OS === 'android' ? '10.0.2.2' : 'localhost'}:${API_PORT}`;
}

export const API_URL = resolveApiUrl();

// true = login simulado, sin llamar a la API.
export const USE_MOCK_AUTH = (process.env.EXPO_PUBLIC_USE_MOCK_AUTH ?? 'false') === 'true';

// true = Talleres y Calendario usan datos de ejemplo (no llama a /api/mi/*).
export const USE_MOCK_DATA = (process.env.EXPO_PUBLIC_USE_MOCK_DATA ?? 'false') === 'true';

export const REQUEST_TIMEOUT_MS = 15000;
