import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { toggleFavorite, type JournalEntry } from '@/utils/journal';
import { deleteStoredPhotos, persistPhoto } from '@/utils/photos';
import { Store } from '@/utils/store';
import { getWeather } from '@/utils/weather';

type JournalContextValue = {
  ready: boolean;
  entries: JournalEntry[];
  addEntry: (text: string, photo: string | null) => Promise<void>;
  toggleEntryFavorite: (date: number) => void;
  deleteAllEntries: () => Promise<void>;
};

const JournalContext = createContext<JournalContextValue | null>(null);

export function JournalProvider({ children }: { children: ReactNode }) {
  const entriesRef = useRef<JournalEntry[]>([]);
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      const stored = await Store.loadItems();
      if (!active) {
        return;
      }
      entriesRef.current = stored;
      setEntries(stored);
      setReady(true);
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  function replaceEntries(next: JournalEntry[]) {
    entriesRef.current = next;
    setEntries(next);
    return Store.saveItems(next);
  }

  async function addEntry(text: string, photo: string | null) {
    const date = Date.now();
    const storedPhoto = photo ? await persistPhoto(photo, date) : null;
    const entry: JournalEntry = {
      text,
      date,
      isFavorite: false,
      photo: storedPhoto,
      location: null,
      weather: null,
    };
    await replaceEntries([entry, ...entriesRef.current]);
    void attachWeather(date);
  }

  async function attachWeather(date: number) {
    const { location, weather } = await getWeather();
    if (!location && !weather) {
      return;
    }
    const current = entriesRef.current;
    if (!current.some((item) => item.date === date)) {
      return;
    }
    await replaceEntries(
      current.map((item) => (item.date === date ? { ...item, location, weather } : item)),
    );
  }

  function toggleEntryFavorite(date: number) {
    void replaceEntries(toggleFavorite(entriesRef.current, date));
  }

  async function deleteAllEntries() {
    await Store.deleteItems();
    deleteStoredPhotos();
    entriesRef.current = [];
    setEntries([]);
  }

  return (
    <JournalContext.Provider
      value={{ ready, entries, addEntry, toggleEntryFavorite, deleteAllEntries }}>
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const value = useContext(JournalContext);
  if (!value) {
    throw new Error('useJournal muss innerhalb von JournalProvider stehen.');
  }
  return value;
}
