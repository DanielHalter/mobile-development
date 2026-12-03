import 'expo-sqlite/localStorage/install';

const DISPLAY_NAME_KEY = 'settings.displayName';

export async function saveDisplayName(name: string): Promise<string> {
  const trimmed = name.trim();
  if (!trimmed) {
    throw new Error('Bitte einen Namen eingeben.');
  }

  try {
    localStorage.setItem(DISPLAY_NAME_KEY, trimmed);
  } catch (error) {
    console.error('Error saving display name.', error);
    throw new Error('Der Name konnte nicht gespeichert werden.');
  }

  return trimmed;
}

/** Liefert den gespeicherten Namen oder null, wenn keiner gespeichert ist. */
export async function loadDisplayName(): Promise<string | null> {
  try {
    return localStorage.getItem(DISPLAY_NAME_KEY);
  } catch (error) {
    console.error('Error loading display name.', error);
    throw new Error('Der gespeicherte Name konnte nicht geladen werden.');
  }
}

export async function resetDisplayName(): Promise<void> {
  try {
    // Nur diesen Schlüssel entfernen – MYJOURNAL_ITEMS bleibt unberührt
    localStorage.removeItem(DISPLAY_NAME_KEY);
  } catch (error) {
    console.error('Error resetting display name.', error);
    throw new Error('Der gespeicherte Name konnte nicht zurückgesetzt werden.');
  }
}