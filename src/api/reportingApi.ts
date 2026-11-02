// utils/reportingApi.ts
"use server";

export async function fetchReportingApi<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T | null> {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    if (!BASE_URL) {
      return null;
    }

    const url = `${BASE_URL.replace(/\/+$/, "")}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}