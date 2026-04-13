'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUsersAction, User } from '@/actions/users/getAllUsers';

// This matches the structure we want to use throughout the app
interface RealUser {
  userId: string;
  fullName: string;
  roleId: string; // Updated from 'role' to 'roleId'
  email?: string;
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
      const storedFullName = parsed.fullName; // "First Last"
      const storedEmail = parsed.email;

      // 1. Fetch users from DB
      const response = await getUsersAction({ pageSize: 100 });

      if (response.success && storedFullName) {
        /**
         * 2. BINDING LOGIC
         * We combine DB firstName and lastName to match the LocalStorage fullName string.
         */
        const match = response.data.find((u: User) => {
          const dbFullName = `${u.firstName} ${u.lastName}`.trim().toLowerCase();
          return dbFullName === storedFullName.trim().toLowerCase();
        });

        if (match) {
          const userData: RealUser = {
            userId: match.id,
            fullName: `${match.firstName} ${match.lastName}`,
            // Accessing roleId from the User object
            roleId: (match as any).roleId || 'default-role-id', 
            email: storedEmail,
          };
          
          setRealUser(userData);
          
          // 3. Sync LocalStorage so it now contains the discovered userId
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
    // Also clear the old mock key if it exists
    localStorage.removeItem('currentUser');
    window.location.href = '/login';
  };

  return (
    <UserContext.Provider value={{ isLoading, logout, realUser, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
};
// /* eslint-disable react-hooks/set-state-in-effect */
// 'use client';

// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { mockLeads, getMemberByEmail, userExists } from '@/components/project/disbursement-solution/SidebarSections/memberHelpers';
// import { Member } from '@/components/project/disbursement-solution/types';

// interface UserContextType {
//   currentUser: Member | null;
//   setCurrentUser: (user: Member | null) => void;
//   isLoading: boolean;
//   login: (email: string) => Promise<boolean>;
//   logout: () => void;
//   userEmail: string | null;
//   // UPDATED: Added userId to handle dynamic backend requests
//   realUser: {
//     userId: string;
//     firstName: string;
//     lastName: string;
//     role: string;
//     email: string;
//   } | null;
// }

// const UserContext = createContext<UserContextType | undefined>(undefined);

// export const useUser = () => {
//   const context = useContext(UserContext);
//   if (!context) {
//     throw new Error('useUser must be used within a UserProvider');
//   }
//   return context;
// };

// export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [currentUser, setCurrentUser] = useState<Member | null>(null);
//   const [realUser, setRealUser] = useState<{
//     userId: string;
//     fullName: string;
//     role: string;
//     email: string;
//   } | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   // Load both mock user and real user data on mount
//   useEffect(() => {
//     // 1. Load mock user logic
//     const savedMockUser = localStorage.getItem('currentUser');
//     if (savedMockUser) {
//       try {
//         const parsed = JSON.parse(savedMockUser);
//         if (userExists(parsed.email)) {
//           setCurrentUser(parsed);
//         } else {
//           setCurrentUser(mockLeads[0]);
//         }
//       } catch (e) {
//         setCurrentUser(mockLeads[0]);
//       }
//     } else {
//       setCurrentUser(mockLeads[0]);
//     }

//     // 2. Load real user data (including userId)
//     const savedRealUser = localStorage.getItem('userData');
//     if (savedRealUser) {
//       try {
//         const parsedData = JSON.parse(savedRealUser);
//         setRealUser(parsedData);
//       } catch (e) {
//         console.error('Failed to parse real user data', e);
//       }
//     }

//     setIsLoading(false);
//   }, []);

//   const login = async (email: string): Promise<boolean> => {
//     setIsLoading(true);
//     await new Promise(resolve => setTimeout(resolve, 500));
    
//     const user = getMemberByEmail(email);
//     if (user) {
//       setCurrentUser(user);
//       localStorage.setItem('currentUser', JSON.stringify(user));
//       setIsLoading(false);
//       return true;
//     }
//     setIsLoading(false);
//     return false;
//   };

//   const logout = () => {
//     setCurrentUser(null);
//     setRealUser(null);
//     localStorage.removeItem('currentUser');
//     localStorage.removeItem('userData');
//   };

//   const userEmail = currentUser?.email || realUser?.email || null;

//   return (
//     <UserContext.Provider 
//       value={{ 
//         currentUser, 
//         setCurrentUser, 
//         isLoading, 
//         login, 
//         logout,
//         userEmail,
//         realUser
//       }}
//     >
//       {children}
//     </UserContext.Provider>
//   );
// };
// /* eslint-disable react-hooks/set-state-in-effect */
// 'use client';

// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { mockLeads, getMemberByEmail, userExists } from '@/components/project/disbursement-solution/SidebarSections/memberHelpers';
// import { Member } from '@/components/project/disbursement-solution/types';

// interface UserContextType {
//   currentUser: Member | null;
//   setCurrentUser: (user: Member | null) => void;
//   isLoading: boolean;
//   login: (email: string) => Promise<boolean>;
//   logout: () => void;
//   userEmail: string | null;
//   // NEW: Real user data from login (name + role)
//   realUser: {
//     fullName: string;
//     role: string;
//     email: string;
//   } | null;
// }

// const UserContext = createContext<UserContextType | undefined>(undefined);

// export const useUser = () => {
//   const context = useContext(UserContext);
//   if (!context) {
//     throw new Error('useUser must be used within a UserProvider');
//   }
//   return context;
// };

// export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [currentUser, setCurrentUser] = useState<Member | null>(null);
//   const [realUser, setRealUser] = useState<{
//     fullName: string;
//     role: string;
//     email: string;
//   } | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   // Load both mock user and real user data on mount
//   useEffect(() => {
//     // 1. Load mock user (your existing logic)
//     const savedMockUser = localStorage.getItem('currentUser');
//     if (savedMockUser) {
//       try {
//         const parsed = JSON.parse(savedMockUser);
//         if (userExists(parsed.email)) {
//           setCurrentUser(parsed);
//         } else {
//           const defaultUser = mockLeads[0];
//           setCurrentUser(defaultUser);
//           localStorage.setItem('currentUser', JSON.stringify(defaultUser));
//         }
//       } catch (e) {
//         const defaultUser = mockLeads[0];
//         setCurrentUser(defaultUser);
//         localStorage.setItem('currentUser', JSON.stringify(defaultUser));
//       }
//     } else {
//       const defaultUser = mockLeads[0];
//       setCurrentUser(defaultUser);
//       localStorage.setItem('currentUser', JSON.stringify(defaultUser));
//     }

//     // 2. Load real user data from login (new)
//     const savedRealUser = localStorage.getItem('userData');
//     if (savedRealUser) {
//       try {
//         setRealUser(JSON.parse(savedRealUser));
//       } catch (e) {
//         console.error('Failed to parse real user data', e);
//       }
//     }

//     setIsLoading(false);
//   }, []);

//   // Login function (mock)
//   const login = async (email: string): Promise<boolean> => {
//     setIsLoading(true);
//     await new Promise(resolve => setTimeout(resolve, 500));
    
//     const user = getMemberByEmail(email);
//     if (user) {
//       setCurrentUser(user);
//       localStorage.setItem('currentUser', JSON.stringify(user));
//       setIsLoading(false);
//       return true;
//     }
//     setIsLoading(false);
//     return false;
//   };

//   const logout = () => {
//     setCurrentUser(null);
//     setRealUser(null);
//     localStorage.removeItem('currentUser');
//     localStorage.removeItem('userData');
//   };

//   const userEmail = currentUser?.email || realUser?.email || null;

//   return (
//     <UserContext.Provider 
//       value={{ 
//         currentUser, 
//         setCurrentUser, 
//         isLoading, 
//         login, 
//         logout,
//         userEmail,
//         realUser   // ← NEW: expose real user data
//       }}
//     >
//       {children}
//     </UserContext.Provider>
//   );
// };