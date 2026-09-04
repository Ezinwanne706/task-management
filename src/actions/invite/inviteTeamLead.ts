import { fetchData } from '../../utils/fetchData';
import {
	InviteTeamLeadPayload,
	InviteTeamLeadResponse,
} from '@/components/team-leads/team.types';
import Cookies from 'js-cookie';

export const inviteTeamLead = async (
	values: Omit<InviteTeamLeadPayload, 'organizationId'>,
): Promise<InviteTeamLeadResponse | null> => {
	const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

	// Get organization ID from your auth context/cookie
	const organizationId = Cookies.get('organizationId') || 'default-org-id';

	const payload = {
		...values,
		organizationId,
	};

	console.log('Final API Payload:', payload);

	const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;

	const response = await fetchData<InviteTeamLeadResponse>(endpoint, {
		method: 'POST',
		body: JSON.stringify(payload),
	});

	return null;
};
