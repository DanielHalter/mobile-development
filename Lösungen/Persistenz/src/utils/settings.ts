import 'expo-sqlite/localStorage/install';

const DISPLAY_NAME_KEY = 'settings.displayName';

export async function saveDisplayName(name: string): Promise<string> {
  const displayName = name.trim();
  if (!displayName) {
    throw new Error('Bitte einen Namen eingeben.');
  }

  try {
    localStorage.setItem(DISPLAY_NAME_KEY, displayName);
  } catch (error) {
    console.error('Error saving display name.', error);
    throw new Error('Der Name konnte nicht gespeichert werden.');
  }

  return displayName;
}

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
    localStorage.removeItem(DISPLAY_NAME_KEY);
  } catch (error) {
    console.error('Error resetting display name.', error);
    throw new Error('Der gespeicherte Name konnte nicht zurückgesetzt werden.');
  }
}
