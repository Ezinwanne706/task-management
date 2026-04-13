// components/teamleads/team.types.ts

export interface InviteTeamLeadPayload {
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	organizationId: string;
	departmentId: string;
	roleId: string;
}

export interface InviteTeamLeadFormData {
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	departmentId: string;
	roleId: string;
}

export interface InviteTeamLeadResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: {
		id: string;
		firstName: string;
		lastName: string;
		email: string;
		organizationId: string;
		phoneNumber: string;
		organizationName: string;
		roleId: string;
	};
}

export interface Department {
	id: string;
	name: string;
	description?: string;
	organizationId: string;
}

export interface Role {
	id: string;
	name: string;
	description?: string;
	permissions?: string[];
	organizationId: string;
}