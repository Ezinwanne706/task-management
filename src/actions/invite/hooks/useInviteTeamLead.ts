/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { inviteUser } from '@/actions/invite/inviteUser';

interface InviteLeadParams {
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	userType: string;
	departmentId: string;
	roleId: string;
}

export const useInviteTeamLead = () => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const inviteLead = async (params: InviteLeadParams) => {
		setLoading(true);
		setError(null);

		try {
			const result = await inviteUser(params);
			return { success: true, data: result };
		} catch (err: any) {
			const errorMessage = err.message || 'Failed to send invitation';
			setError(errorMessage);
			return { success: false, error: errorMessage };
		} finally {
			setLoading(false);
		}
	};

	return { inviteLead, loading, error };
};
