import { useState } from 'react';
import { inviteTeamLead } from '../inviteTeamLead';
import {
	InviteTeamLeadFormData,
	InviteTeamLeadResponse,
} from '@/components/teamleads/team.types';

export const useInviteTeamLead = () => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState<InviteTeamLeadResponse | null>(null);

	const inviteLead = async (formData: InviteTeamLeadFormData) => {
		setLoading(true);
		setError(null);

		try {
			const payload = {
				firstName: formData.firstName,
				lastName: formData.lastName,
				email: formData.email,
				phoneNumber: formData.phoneNumber,
				roleId: mapRoleToId(
					formData.roleTitle || '',
					formData.department || '',
				),
			};

			console.log('Sending payload:', payload);

			const response = await inviteTeamLead(payload);

			if (response) {
				setSuccess(response);
				return { success: true, data: response };
			}
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : 'Failed to invite team lead';
			setError(errorMessage);
			return { success: false, error: errorMessage };
		} finally {
			setLoading(false);
		}
	};

	// Temporary mapping - you'll get real roleIds from your API
	const mapRoleToId = (title: string, department: string): string => {
		console.log(`Mapping ${title} from ${department} to roleId`);
		return 'role-id-placeholder'; // Replace with actual role ID from your roles API
	};

	return {
		inviteLead,
		loading,
		error,
		success,
	};
};
