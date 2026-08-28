// src/types/common.ts

export interface ApiResponse<T> {
  data: T;
  message: string;
  status: boolean;
  statusCode: number;
}

export interface ApiError {
  statusCode: number;
  status: boolean;
  message: string;
  data: null;
}