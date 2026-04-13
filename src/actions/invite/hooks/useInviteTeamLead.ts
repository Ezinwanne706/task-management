/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { inviteUser } from '@/actions/invite/inviteUser';
// import { InviteUserResponse } from '@/actions/auth/inviteUser';
import {
	InviteTeamLeadFormData,
	InviteTeamLeadResponse,
} from '@/components/teamleads/team.types';

export const useInviteTeamLead = () => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState<any | null>(null);

	const inviteLead = async (formData: any) => {
		setLoading(true);
		setError(null);

		try {
			// Validate required fields
			if (!formData.firstName?.trim()) {
				throw new Error('First name is required');
			}
			if (!formData.lastName?.trim()) {
				throw new Error('Last name is required');
			}
			if (!formData.email?.trim()) {
				throw new Error('Email is required');
			}
			if (!formData.phoneNumber?.trim()) {
				throw new Error('Phone number is required');
			}
			if (!formData.departmentId) {
				throw new Error('Department is required');
			}
			if (!formData.roleId) {
				throw new Error('Role is required');
			}

			const payload = {
				firstName: formData.firstName.trim(),
				lastName: formData.lastName.trim(),
				email: formData.email.trim().toLowerCase(),
				phoneNumber: formData.phoneNumber,
				departmentId: formData.departmentId,
				roleId: formData.roleId,
			};

			const response = await inviteUser(payload);

			if (response?.status === true) {
				console.log('✅ Invite successful:', response);
				setSuccess(response as unknown as InviteTeamLeadResponse);
				return { success: true, data: response };
			} else {
				throw new Error(response?.message || 'Failed to invite');
			}
		} catch (err: any) {
			console.error('❌ Invite error:', err);
			const errorMessage = err.message || 'Failed to invite';
			setError(errorMessage);
			return { success: false, error: errorMessage };
		} finally {
			setLoading(false);
		}
	};

	return {
		inviteLead,
		loading,
		error,
		success,
	};
};