import Constants from 'expo-constants';

import { type JournalEntry } from '@/utils/journal';

export type RemoteEntry = {
  id: string;
  text: string;
  createdAt: number;
};

function apiBase(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
  if (configured) {
    return configured;
  }

  // Adresse des Expo-Servers. Der leitet /api/ an das Backend auf Port 3000 weiter.
  const host = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  if (host) {
    const secure = host.includes('exp.direct');
    return `${secure ? 'https' : 'http'}://${host}`;
  }

  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    return window.location.origin;
  }

  return 'http://127.0.0.1:3000';
}

export function entriesUrl(): string {
  return `${apiBase()}/api/v1/entries`;
}

function toJournalEntry(entry: RemoteEntry): JournalEntry {
  return {
    id: entry.id,
    text: entry.text,
    date: entry.createdAt,
  };
}

function isRemoteEntry(value: unknown): value is RemoteEntry {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const entry = value as Partial<RemoteEntry>;
  return typeof entry.id === 'string' && typeof entry.text === 'string' && typeof entry.createdAt === 'number';
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.trimStart().startsWith('<')) {
    throw new Error('Die Antwort ist eine Webseite, kein JSON. Backend neu starten, danach die App.');
  }
  try {
    return text ? (JSON.parse(text) as unknown) : null;
  } catch {
    throw new Error('Die Antwort ist kein JSON.');
  }
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item) => typeof item === 'string' && item.length > 0);
}

function errorText(body: unknown): string | null {
  if (!body || typeof body !== 'object') {
    return null;
  }
  if ('messages' in body) {
    const messages = stringList(body.messages);
    if (messages.length > 0) {
      return messages.join(' ');
    }
  }
  if ('message' in body && typeof body.message === 'string' && body.message) {
    return body.message;
  }
  if ('error' in body && typeof body.error === 'string') {
    return body.error;
  }
  return null;
}

function failureMessage(status: number, body: unknown): string {
  if (status === 502) {
    return 'Das Backend läuft nicht. Zuerst im Ordner Beispiele/Backend npm start.';
  }
  return errorText(body) ?? `Der Server antwortet mit Status ${status}.`;
}

async function request(url: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new Error('Das Backend ist nicht erreichbar.');
  }

  const body = await readBody(response);
  if (!response.ok) {
    throw new Error(failureMessage(response.status, body));
  }
  return body;
}

export async function loadEntries(): Promise<JournalEntry[]> {
  const body = await request(`${entriesUrl()}?limit=100`);
  if (!body || typeof body !== 'object' || !('data' in body) || !Array.isArray(body.data)) {
    throw new Error('Die Antwort enthält keine Liste.');
  }
  return body.data.filter(isRemoteEntry).map(toJournalEntry);
}

export async function createEntry(text: string): Promise<JournalEntry> {
  const body = await request(entriesUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!isRemoteEntry(body)) {
    throw new Error('Die Antwort enthält keinen Eintrag.');
  }
  return toJournalEntry(body);
}
