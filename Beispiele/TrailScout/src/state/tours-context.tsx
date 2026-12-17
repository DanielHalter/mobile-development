import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

import { loadStoredTours, saveStoredTours } from '@/utils/store';
import { type Tour } from '@/utils/tour';

type ToursContextValue = {
  tours: Tour[];
  setTours: Dispatch<SetStateAction<Tour[]>>;
};

const ToursContext = createContext<ToursContextValue | null>(null);

export function ToursProvider({ children }: { children: ReactNode }) {
  const [tours, setTours] = useState<Tour[]>(loadStoredTours);

  useEffect(() => {
    saveStoredTours(tours);
  }, [tours]);

  return <ToursContext.Provider value={{ tours, setTours }}>{children}</ToursContext.Provider>;
}

export function useTours(): ToursContextValue {
  const value = useContext(ToursContext);
  if (!value) {
    throw new Error('useTours braucht den ToursProvider.');
  }
  return value;
}
