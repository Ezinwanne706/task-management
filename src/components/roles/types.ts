// src/components/roles/types.ts

export interface Permission {
	id: string;
	label: string;
	description: string;
	icon: React.ReactNode;
	category?: string;
}

export interface Role {
	id: string;
	name: string;
	createdBy?: string;
	createdAt?: string;
	permissions?: string[];
	status?: string;
	organizationId?: string;
}

export type ViewType = 'table' | 'form';