// actions/roles/getRoles.ts

'use server';

export interface Role {
	id: string;
	name: string;
	organizationId: string;
}

// ✅ HARDCODE THE CORRECT ORGANIZATION ID
const CORRECT_ORG_ID = 'OR-ASK0241SCP0HTF';

// ✅ CONFIRMED WORKING ROLE IDs
const AVAILABLE_ROLES: Role[] = [
	{
		id: 'R-5PSWC38EFH',
		name: 'MANAGEMENT',
		organizationId: CORRECT_ORG_ID,
	},
	{
		id: 'R-PG65Z6XFAS',
		name: 'TEAM_LEAD',
		organizationId: CORRECT_ORG_ID,
	},
];

export const getRoles = async (): Promise<Role[]> => {
	console.log('📋 Returning hardcoded roles:', AVAILABLE_ROLES);
	return AVAILABLE_ROLES;
};