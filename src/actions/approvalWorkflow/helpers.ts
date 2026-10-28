// src/actions/approvals/helpers.ts
"use client";

import Cookies from "js-cookie";

export interface MutationResult<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  statusCode: number;
}

export interface ListResult<T = unknown> {
  success: boolean;
  message: string;
  data: T[];
  total: number;
}

export interface ApiEnvelope<T = unknown> {
  status?: boolean;
  success?: boolean;
  statusCode?: number;
  message?: string;
  data?: T | { items?: T[]; total?: number };
}

export function authBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL || "").replace(
    /\/+$/,
    "",
  );
}

export function reportingBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || "").replace(
    /\/+$/,
    "",
  );
}

export function authHeaders(): HeadersInit {
  const token = Cookies.get("accessToken");
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function jsonHeaders(): HeadersInit {
  return { "Content-Type": "application/json" };
}

export function appendFilters(
  qs: URLSearchParams,
  filters?: Record<string, string | boolean>,
) {
  if (!filters) return;
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qs.append(key, String(value));
    }
  });
}

export function mapMutation(
  response: ApiEnvelope | null | undefined,
  fallbackMessage = "Operation completed",
): MutationResult {
  const isSuccess =
    response?.status === true ||
    response?.statusCode === 200 ||
    response?.statusCode === 201;

  return {
    success: isSuccess,
    message: response?.message || fallbackMessage,
    data: (response?.data as unknown) ?? null,
    statusCode: response?.statusCode || (isSuccess ? 200 : 400),
  };
}

export function mapList(
  response: ApiEnvelope | null | undefined,
  fallbackMessage: string,
): ListResult {
  const raw = response?.data;
  const items = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { items?: unknown[] })?.items)
      ? ((raw as { items: unknown[] }).items)
      : [];

  const total =
    !Array.isArray(raw) &&
    typeof (raw as { total?: number })?.total === "number"
      ? (raw as { total: number }).total
      : items.length;

  return {
    success: Boolean(response?.status || response?.success),
    data: items,
    total,
    message: response?.message || fallbackMessage,
  };
}

export function mutationError(error: unknown): MutationResult {
  return {
    success: false,
    message:
      error instanceof Error ? error.message : "An unexpected error occurred",
    data: null,
    statusCode: 500,
  };
}

export function listError(error: unknown, fallback: string): ListResult {
  return {
    success: false,
    data: [],
    total: 0,
    message: error instanceof Error ? error.message : fallback,
  };
}