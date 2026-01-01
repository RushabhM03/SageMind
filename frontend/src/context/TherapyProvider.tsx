/* eslint-disable react-refresh/only-export-components */
// src/context/TherapyProvider.tsx
import { createContext, useContext } from 'react';
import { useTherapy } from '../hooks/useTherapy';

const TherapyContext = createContext<ReturnType<typeof useTherapy> | null>(null);

export function TherapyProvider({ children }: { children: React.ReactNode }) {
  const therapy = useTherapy();
  return (
    <TherapyContext.Provider value={therapy}>
      {children}
    </TherapyContext.Provider>
  );
}

export function useTherapyContext() {
  const ctx = useContext(TherapyContext);
  if (!ctx) throw new Error('useTherapyContext must be used inside TherapyProvider');
  return ctx;
}
