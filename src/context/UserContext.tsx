/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
 
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUsersAction, User } from '@/actions/users/getAllUsers';

interface RealUser {
  userId: string;
  organizationId: string;
  fullName: string;
  roleId: string; 
  email?: string;
  dateRegistered?: string;
}
 
interface UserContextType {
  isLoading: boolean;
  logout: () => void;
  realUser: RealUser | null;
  refreshUser: () => Promise<void>;
}
 
const UserContext = createContext<UserContextType | undefined>(undefined);
 
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};
 
export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [realUser, setRealUser] = useState<RealUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
 
  const refreshUser = useCallback(async () => {
    const savedData = localStorage.getItem('userData');
    
    if (!savedData) {
      setIsLoading(false);
      return;
    }
 
    try {
      const parsed = JSON.parse(savedData);
      // FIX: Ensure storedFullName is a string to avoid .trim() errors
      const storedFullName = parsed.fullName ? String(parsed.fullName) : null;
      const storedEmail = parsed.email;

      const response = await getUsersAction({ pageSize: 100 });
 
      if (response.success && storedFullName) {
        const match = response.data.find((u: User) => {
          const dbFullName = `${u.firstName} ${u.lastName}`.trim().toLowerCase();
          const targetName = Array.isArray(storedFullName) ? storedFullName[1] : storedFullName;
          return dbFullName === String(targetName || '').trim().toLowerCase();
        });
 
        if (match) {
          const userData: RealUser = {
            userId: match.id,
            organizationId: match.organizationId || parsed.organizationId || '',
            fullName: `${match.firstName} ${match.lastName}`,
            roleId: (match as any).roleId || 'default-role-id', 
            email: storedEmail,
            dateRegistered: (match as any).createdAt || (match as any).dateRegistered || new Date().toISOString(),
          };
          
          setRealUser(userData);
          
          localStorage.setItem('userData', JSON.stringify(userData));
        } else {
          console.warn("UserProvider: No database match found for name:", storedFullName);
        }
      }
    } catch (e) {
      console.error('UserProvider Error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);
 
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);
 
  const logout = () => {
    setRealUser(null);
    localStorage.removeItem('userData');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('organizationId');
    // Clear cookies as well
    document.cookie = "accessToken=; Max-Age=0; path=/;";
    document.cookie = "organizationId=; Max-Age=0; path=/;";
    window.location.href = '/login';
  };
 
  return (
    <UserContext.Provider value={{ isLoading, logout, realUser, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
};