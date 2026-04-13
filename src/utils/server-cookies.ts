/* eslint-disable @typescript-eslint/no-explicit-any */
// utils/server-cookies.ts

'use server';

import { cookies } from 'next/headers';

export async function getServerCookie(name: string): Promise<string | undefined> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(name);
    return cookie?.value;
  } catch (error) {
    console.error(`Error getting cookie ${name}:`, error);
    return undefined;
  }
}

export async function setServerCookie(name: string, value: string, options?: any) {
  try {
    const cookieStore = await cookies();
    cookieStore.set(name, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      ...options,
    });
  } catch (error) {
    console.error(`Error setting cookie ${name}:`, error);
  }
}