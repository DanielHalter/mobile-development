import { createContext, useContext, useState, type ReactNode } from 'react';

import { INITIAL_TOURS, type Tour } from '@/utils/tour';

type ToursContextValue = {
  tours: Tour[];
  setTours: (tours: Tour[]) => void;
};

const ToursContext = createContext<ToursContextValue | null>(null);

export function ToursProvider({ children }: { children: ReactNode }) {
  const [tours, setTours] = useState<Tour[]>(INITIAL_TOURS);

  return <ToursContext.Provider value={{ tours, setTours }}>{children}</ToursContext.Provider>;
}

export function useTours(): ToursContextValue {
  const value = useContext(ToursContext);
  if (!value) {
    throw new Error('useTours braucht den ToursProvider.');
  }
  return value;
}
