/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockLeads, getMemberByEmail, userExists } from '@/components/project/disbursement-solution/SidebarSections/memberHelpers';
import { Member } from '@/components/project/disbursement-solution/types';

interface UserContextType {
  currentUser: Member | null;
  setCurrentUser: (user: Member | null) => void;
  isLoading: boolean;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  userEmail: string | null;
  // NEW: Real user data from login (name + role)
  realUser: {
    fullName: string;
    role: string;
    email: string;
  } | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [realUser, setRealUser] = useState<{
    fullName: string;
    role: string;
    email: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load both mock user and real user data on mount
  useEffect(() => {
    // 1. Load mock user (your existing logic)
    const savedMockUser = localStorage.getItem('currentUser');
    if (savedMockUser) {
      try {
        const parsed = JSON.parse(savedMockUser);
        if (userExists(parsed.email)) {
          setCurrentUser(parsed);
        } else {
          const defaultUser = mockLeads[0];
          setCurrentUser(defaultUser);
          localStorage.setItem('currentUser', JSON.stringify(defaultUser));
        }
      } catch (e) {
        const defaultUser = mockLeads[0];
        setCurrentUser(defaultUser);
        localStorage.setItem('currentUser', JSON.stringify(defaultUser));
      }
    } else {
      const defaultUser = mockLeads[0];
      setCurrentUser(defaultUser);
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }

    // 2. Load real user data from login (new)
    const savedRealUser = localStorage.getItem('userData');
    if (savedRealUser) {
      try {
        setRealUser(JSON.parse(savedRealUser));
      } catch (e) {
        console.error('Failed to parse real user data', e);
      }
    }

    setIsLoading(false);
  }, []);

  // Login function (mock)
  const login = async (email: string): Promise<boolean> => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const user = getMemberByEmail(email);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      setIsLoading(false);
      return true;
    }
    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    setRealUser(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userData');
  };

  const userEmail = currentUser?.email || realUser?.email || null;

  return (
    <UserContext.Provider 
      value={{ 
        currentUser, 
        setCurrentUser, 
        isLoading, 
        login, 
        logout,
        userEmail,
        realUser   // ← NEW: expose real user data
      }}
    >
      {children}
    </UserContext.Provider>
  );
};