// actions/api/client.ts

import Cookies from 'js-cookie';

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
  requireAuth?: boolean;
}

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL || 'https://protrack-auth-service.staging.redpay.africa';
  }

  private getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      // First try to get from cookie (for middleware/SSR)
      const cookieToken = Cookies.get('accessToken');
      if (cookieToken) return cookieToken;
      
      // Fallback to localStorage
      return localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
    }
    return null;
  }

  private setAuthToken(token: string): void {
    if (typeof window !== 'undefined') {
      // Store in both places for consistency
      Cookies.set('accessToken', token, {
        expires: 7,
        secure: true,
        sameSite: 'lax',
        path: '/',
      });
      localStorage.setItem('accessToken', token);
    }
  }

  private removeAuthToken(): void {
    if (typeof window !== 'undefined') {
      Cookies.remove('accessToken');
      Cookies.remove('refreshToken');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      sessionStorage.removeItem('accessToken');
    }
  }

  private async request<T>(
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'accept': 'text/plain',
    };

    if (options.requireAuth !== false) {
      const token = this.getAuthToken();
      if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      console.log(`📡 API Request: ${options.method || 'GET'} ${url}`);
      
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        if (response.status === 401) {
          this.removeAuthToken();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth:logout'));
          }
          throw new Error(data.message || 'Session expired. Please login again.');
        }
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data as T;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  get<T>(endpoint: string, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }
}

export const apiClient = new ApiClient();