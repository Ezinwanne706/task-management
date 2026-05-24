'use client';
 
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUsersAction, User } from '@/actions/users/getAllUsers';
import { jwtDecode } from 'jwt-decode';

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

interface JWTPayload {
  sub?: string;
  id?: string;
  userId?: string;
  email?: string;
  organizationId?: string;
  [key: string]: any;
}
 
const UserContext = createContext<UserContextType | undefined>(undefined);
 
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};

const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
};
 
export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [realUser, setRealUser] = useState<RealUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
 
  const refreshUser = useCallback(async () => {
    const token = getCookie('accessToken');
    
    if (!token) {
      setRealUser(null);
      setIsLoading(false);
      return;
    }
 
    try {
      const decoded = jwtDecode<JWTPayload>(token);
      const tokenUserId = decoded.sub || decoded.id || decoded.userId;
      
      if (!tokenUserId) {
        console.warn("JWT Decoded successfully, but no user identifier (sub, id, userId) was found inside the claims payload.");
        setIsLoading(false);
        return;
      }

      const response = await getUsersAction({ pageSize: 100 });
 
      if (response.success && Array.isArray(response.data)) {
        const match = response.data.find((u: User) => String(u.id) === String(tokenUserId));
 
        if (match) {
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
          console.warn(`UserProvider: Token ID '${tokenUserId}' has no match inside database profiles.`);
        }
      }
    } catch (e) {
      console.error('UserProvider JWT Decode or Profile Load Failure:', e);
      setRealUser(null);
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