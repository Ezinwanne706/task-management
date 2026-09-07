// actions/api/client.ts
import Cookies from "js-cookie";

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
  requireAuth?: boolean;
}

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = "") {
    const fromEnv = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL || "";
    this.baseUrl = (baseUrl || fromEnv).replace(/\/+$/, "");
  }

  private getAuthToken(): string | null {
    if (typeof window === "undefined") return null;
    return Cookies.get("accessToken") || null;
  }

  private setAuthToken(token: string): void {
    if (typeof window === "undefined") return;
    Cookies.set("accessToken", token, {
      expires: 7,
      secure: true,
      sameSite: "lax",
      path: "/",
    });
  }

  private removeAuthToken(): void {
    if (typeof window === "undefined") return;
    Cookies.remove("accessToken", { path: "/" });
    Cookies.remove("refreshToken", { path: "/" });
  }

  private async request<T>(
    endpoint: string,
    options: FetchOptions = {},
  ): Promise<T> {
    if (!this.baseUrl) {
      throw new Error("Authentication API base URL is not configured");
    }

    const url = `${this.baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

    const defaultHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      accept: "application/json",
    };

    if (options.requireAuth !== false) {
      const token = this.getAuthToken();
      if (token) {
        defaultHeaders.Authorization = `Bearer ${token}`;
      }
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401) {
        this.removeAuthToken();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:logout"));
        }
        throw new Error(
          (data as { message?: string }).message ||
            "Session expired. Please login again.",
        );
      }
      throw new Error(
        (data as { message?: string }).message ||
          `HTTP error! status: ${response.status}`,
      );
    }

    return data as T;
  }

  get<T>(endpoint: string, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  post<T>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }
}

export const apiClient = new ApiClient();