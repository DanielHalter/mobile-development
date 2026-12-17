import 'expo-sqlite/localStorage/install';

import { INITIAL_TOURS, parseTours, type Tour } from '@/utils/tour';

const TOURS_KEY = 'TRAILSCOUT_TOURS';

export function loadStoredTours(): Tour[] {
  try {
    const json = localStorage.getItem(TOURS_KEY);
    return json ? parseTours(JSON.parse(json)) : INITIAL_TOURS;
  } catch (error) {
    console.error('Touren konnten nicht gelesen werden.', error);
    return INITIAL_TOURS;
  }
}

export function saveStoredTours(tours: Tour[]): void {
  try {
    localStorage.setItem(TOURS_KEY, JSON.stringify(tours));
  } catch (error) {
    console.error('Touren konnten nicht gespeichert werden.', error);
  }
}
