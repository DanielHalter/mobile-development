import Constants from 'expo-constants';

import { parseTours, type Tour } from '@/utils/tour';

function apiBase(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
  if (configured) {
    return configured;
  }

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

export const API = apiBase();

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(API + path, init);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

function postJson(path: string, body: unknown): Promise<unknown> {
  return requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function fetchTours(): Promise<Tour[]> {
  return parseTours(await requestJson('/tours'));
}

/** Lädt die Bilddatei hoch und liefert ihren Pfad auf dem Server. */
export async function uploadPhoto(tourId: string, imageBase64: string): Promise<string> {
  const result = (await postJson('/uploads', { tourId, imageBase64 })) as { photoUri?: unknown };
  if (typeof result.photoUri !== 'string') {
    throw new Error('Der Server hat keine Fotoadresse geliefert.');
  }
  return result.photoUri;
}

/** Die Id kommt von der App. Ein zweiter Versuch aktualisiert deshalb dieselbe Tour. */
export async function sendTour(tour: Tour, photoUri: string | null): Promise<void> {
  const { id, title, description, points } = tour;
  await postJson('/tours', { id, title, description, points, photoUri });
}
