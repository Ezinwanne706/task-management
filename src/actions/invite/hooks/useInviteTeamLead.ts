// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // actions/invite/hooks/useInviteTeamLead.ts

// 'use client';

// import { useState } from 'react';
// import { inviteUser } from '@/actions/invite/inviteUser';
// export const useInviteTeamLead = () => {
// 	const [loading, setLoading] = useState(false);
// 	const [error, setError] = useState<string | null>(null);
// 	const [success, setSuccess] = useState<any | null>(null);

// 	const inviteLead = async (formData: any) => {
// 		setLoading(true);
// 		setError(null);

// 		try {
// 			console.log('📤 useInviteTeamLead received:', formData);

// 			// Validate required fields
// 			if (!formData.firstName?.trim()) {
// 				throw new Error('First name is required');
// 			}
// 			if (!formData.lastName?.trim()) {
// 				throw new Error('Last name is required');
// 			}
// 			if (!formData.email?.trim()) {
// 				throw new Error('Email is required');
// 			}
// 			if (!formData.phoneNumber?.trim()) {
// 				throw new Error('Phone number is required');
// 			}
// 			if (!formData.departmentId) {
// 				throw new Error('Department is required');
// 			}
// 			if (!formData.roleId) {
// 				throw new Error('Role is required');
// 			}

// 			const payload = {
// 				firstName: formData.firstName,
// 				lastName: formData.lastName,
// 				email: formData.email,
// 				phoneNumber: formData.phoneNumber,
// 				departmentId: formData.departmentId,
// 				roleId: formData.roleId,
// 			};

// 			console.log('📤 Calling inviteUser with:', payload);

// 			const response = await inviteUser(payload);

// 			console.log('📥 inviteUser response:', response);

// 			if (response?.status === true) {
// 				setSuccess(response);
// 				return { success: true, data: response };
// 			} else {
// 				throw new Error(response?.message || 'Failed to invite');
// 			}
// 		} catch (err: any) {
// 			console.error('❌ inviteLead error:', err);
// 			const errorMessage = err.message || 'Failed to invite';
// 			setError(errorMessage);
// 			return { success: false, error: errorMessage };
// 		} finally {
// 			setLoading(false);
// 		}
// 	};

// 	return {
// 		inviteLead,
// 		loading,
// 		error,
// 		success,
// 	};
// };

/* eslint-disable @typescript-eslint/no-explicit-any */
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
