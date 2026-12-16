import Constants from 'expo-constants';

import { type Tour } from '@/utils/tour';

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

export async function loadTours(setTours: (tours: Tour[]) => void) {
  const r = await fetch(API + '/tours');
  setTours(await r.json());
}
