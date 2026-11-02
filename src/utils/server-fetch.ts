/* eslint-disable @typescript-eslint/no-explicit-any */
// utils/server-fetch.ts

'use server';

import { cookies } from 'next/headers';

interface ServerFetchOptions {
  method: string;
  body?: any;
  headers?: Record<string, string>;
}

export async function serverFetch<T = any>(
  url: string,
  options: ServerFetchOptions
): Promise<T> {
  try {
    // Get cookies server-side
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;
    
    if (!accessToken) {
      throw new Error('No access token found. Please log in again.');
    }

    const response = await fetch(url, {
      method: options.method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Server fetch error:', response.status, data);
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data as T;
  } catch (error: any) {
    console.error('Server fetch error:', error.message);
    throw error;
  }
}