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
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on initial mount
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        // Validate that the user still exists in mockLeads
        if (userExists(parsedUser.email)) {
          setCurrentUser(parsedUser);
        } else {
          // If user doesn't exist, set default
          const defaultUser = mockLeads.find(lead => lead.email === 'chinedu@example.com') || mockLeads[0];
          setCurrentUser(defaultUser);
          localStorage.setItem('currentUser', JSON.stringify(defaultUser));
        }
      } catch (e) {
        console.error('Failed to parse user from localStorage', e);
        const defaultUser = mockLeads[0];
        setCurrentUser(defaultUser);
        localStorage.setItem('currentUser', JSON.stringify(defaultUser));
      }
    } else {
      // For demo purposes, set a default user (Chinedum Odii)
      const defaultUser = mockLeads.find(lead => lead.email === 'chinedu@example.com') || mockLeads[0];
      setCurrentUser(defaultUser);
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }
    setIsLoading(false);
  }, []);

  // Login function
  const login = async (email: string): Promise<boolean> => {
    setIsLoading(true);
    // Simulate API call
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

  // Logout function
  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  // Helper to get user email
  const userEmail = currentUser?.email || null;

  return (
    <UserContext.Provider value={{ 
      currentUser, 
      setCurrentUser, 
      isLoading, 
      login, 
      logout,
      userEmail
    }}>
      {children}
    </UserContext.Provider>
  );
};