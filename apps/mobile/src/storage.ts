import AsyncStorage from '@react-native-async-storage/async-storage';
import { apply, initialState, localDay } from '@rivalfit/domain';
import type { Command, State } from '@rivalfit/domain';

const key = 'rivalfit-native-v1';
const api = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
export const connected = Boolean(api);

async function request(path: string, options?: RequestInit): Promise<State> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    let response: Response;
    try {
      response = await fetch(api + path, { ...options, signal: controller.signal });
    } catch {
      throw new Error('Could not reach the beta API. Check the server and connection.');
    }
    const body = await response.json();
    if (!response.ok) throw new Error(body.error ?? 'The beta API could not save this change.');
    return body as State;
  } finally {
    clearTimeout(timeout);
  }
}

export async function load(): Promise<State> {
  if (connected) return request('/v1/state');
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return initialState();
  const state = JSON.parse(raw) as State;
  if (state?.version !== 1 || !Array.isArray(state.activities) || !Array.isArray(state.challenges)
      || !Array.isArray(state.friends)) throw new Error('Saved data could not be opened.');
  return state;
}

export async function commit(state: State, command: Command) {
  if (connected) {
    // Validate before encoding, because JSON serializes NaN as null.
    apply(state, command, localDay(), 'validation');
    return request('/v1/commands', { method: 'POST',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify(command) });
  }
  const next = apply(state, command, localDay(), Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  await AsyncStorage.setItem(key, JSON.stringify(next));
  return next;
}
