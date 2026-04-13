/* eslint-disable @typescript-eslint/no-explicit-any */
// utils/reportingApi.ts

'use server';

const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

export async function fetchReportingApi<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T | null> {
  try {
    const url = `${BASE_URL}${endpoint}`;
    console.log(`📡 Reporting API Request: ${options.method || 'GET'} ${url}`);

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      console.error(`Reporting API error: ${response.status}`);
      return null;
    }

    const data = await response.json();
    return data as T;
  } catch (error: any) {
    console.error('Reporting API fetch error:', error.message);
    return null;
  }
}