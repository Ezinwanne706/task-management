// src/providers/dashboard-provider.tsx
'use client';

import React, { createContext, useContext, useState } from 'react';

type DashboardContextType = {
  isPopulated: boolean;
  setIsPopulated: (value: boolean) => void;
  populateDashboard: () => void;
};

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [isPopulated, setIsPopulated] = useState(false);

  const populateDashboard = () => {
    setIsPopulated(true);
  };

  return (
    <DashboardContext.Provider value={{ isPopulated, setIsPopulated, populateDashboard }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}