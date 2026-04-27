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
  userType?: string;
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
    const currentUserRaw = localStorage.getItem('currentUser');
    
    if (!savedData && !currentUserRaw) {
      setIsLoading(false);
      return;
    }
 
    try {
      const parsed = savedData ? JSON.parse(savedData) : JSON.parse(currentUserRaw || '{}');
      
      // Extraction logic for email
      let storedEmail = (parsed.email || parsed.userEmail || '').toLowerCase().trim();

      if (!storedEmail && parsed.fullName?.includes(',')) {
        storedEmail = parsed.fullName.split(',')[0].toLowerCase().trim();
      }

      const response = await getUsersAction({ pageSize: 100 });
 
      if (response.success && storedEmail) {
        const match = response.data.find((u: User) => {
          return u.email?.toLowerCase().trim() === storedEmail;
        });
 
        if (match) {
          // FIX: Use '??' to ensure strict strings are never null/undefined
          const userData: RealUser = {
            userId: match.id ?? '',
            organizationId: match.organizationId ?? '', 
            fullName: `${match.firstName ?? ''} ${match.lastName ?? ''}`.trim(),
            roleId: match.roleId ?? 'default-role', 
            email: match.email ?? '',
            dateRegistered: match.dateRegistered ?? new Date().toISOString(),
            userType: (match as any).userType ?? 'STAFF'
          };
          
          setRealUser(userData);
          localStorage.setItem('userData', JSON.stringify(userData));
        } else {
          console.warn(`UserProvider: No DB match for email: ${storedEmail}`);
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
    localStorage.clear(); 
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