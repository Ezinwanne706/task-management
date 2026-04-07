/* eslint-disable @typescript-eslint/no-explicit-any */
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
			// Map roleTitle to actual roleId - UPDATE THESE WITH REAL IDs FROM YOUR SYSTEM
			const roleId = mapRoleToId(
				formData.roleTitle || '',
				formData.department || '',
			);

		const payload = {
			firstName: formData.firstName,
			lastName: formData.lastName,
			email: formData.email,
			phoneNumber: formData.phoneNumber,
			organizationId: 'your-real-organization-id',
			departmentId: formData.department || "string",
			roleId: roleId,
		};

			console.log('🚀 FINAL PAYLOAD being sent to invite-user:', payload);

			const response = await inviteTeamLead(payload);

			if (response?.status === true) {
				console.log('✅ Invite successful:', response);
				setSuccess(response);
				return { success: true, data: response };
			} else {
				throw new Error(response?.message || 'Failed to invite team lead');
			}
		} catch (err: any) {
			const errorMessage = err.message || 'Failed to invite team lead';
			console.error('❌ Invite failed:', err);
			setError(errorMessage);
			return { success: false, error: errorMessage };
		} finally {
			setLoading(false);
		}
	};

	// Update this function with real role IDs from your backend
	const mapRoleToId = (title: string, department: string): string => {
		const normalizedTitle = title.toLowerCase().trim();

		const roleMap: Record<string, string> = {
			ceo: 'role-ceo-uuid-here', // Replace with real UUID
			'lead designer': 'role-design-lead-uuid-here',
			designer: 'role-designer-uuid-here',
			developer: 'role-developer-uuid-here',
			manager: 'role-manager-uuid-here',
			'product manager': 'role-product-manager-uuid-here',
			sales: 'role-sales-uuid-here',
			marketing: 'role-marketing-uuid-here',
			'team lead': 'role-team-lead-uuid-here',
			// Add more mappings as you get real role IDs
		};

		return roleMap[normalizedTitle] || 'role-team-lead-uuid-here'; // fallback
	};

	return {
		inviteLead,
		loading,
		error,
		success,
	};
};
