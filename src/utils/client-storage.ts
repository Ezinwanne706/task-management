// utils/client-storage.ts

'use client';

export function setOrganizationId(orgId: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('organizationId', orgId);
    document.cookie = `organizationId=${orgId}; path=/; max-age=604800`;
    console.log('✅ Organization ID set:', orgId);
  }
}

export function getOrganizationId(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('organizationId');
  }
  return null;
}

export function setUserData(fullName: string, role: string, email: string, organizationId: string) {
  if (typeof window !== 'undefined') {
    const userData = { fullName, role, email, organizationId };
    localStorage.setItem('userData', JSON.stringify(userData));
    localStorage.setItem('userName', fullName);
    localStorage.setItem('userRole', role);
    localStorage.setItem('userEmail', email);
    console.log('✅ User data set:', userData);
  }
}