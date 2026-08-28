// src/types/role.ts

import type { ReactNode } from "react";

export interface Permission {
  id: string;
  label: string;
  description: string;
  icon: ReactNode;
  category?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  permissions?: string[];
  status?: string;
  organizationId?: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
}

export type ViewType = "table" | "form";