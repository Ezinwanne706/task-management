// components/OrgIdSync.tsx

'use client';

import { useEffect } from 'react';
import Cookies from 'js-cookie';

// Known organization IDs
const CREATE_ROLE_ORG_ID = 'O-JJPHV78N8J';
const INVITE_ORG_ID = 'OR-ASK0241SCP0HTF';

export function OrgIdSync() {
	useEffect(() => {
		// Sync organization IDs between localStorage and cookies
		
		// Check if we have the create-role org ID
		let createRoleOrgId = localStorage.getItem('organizationId');
		if (!createRoleOrgId) {
			createRoleOrgId = CREATE_ROLE_ORG_ID;
			localStorage.setItem('organizationId', createRoleOrgId);
		}
		
		// Set the invite org ID
		localStorage.setItem('inviteOrgId', INVITE_ORG_ID);
		
		// Set cookies for both
		Cookies.set('organizationId', createRoleOrgId, {
			expires: 7,
			secure: true,
			sameSite: 'lax',
			path: '/',
		});
		
		Cookies.set('inviteOrgId', INVITE_ORG_ID, {
			expires: 7,
			secure: true,
			sameSite: 'lax',
			path: '/',
		});
		
		console.log('✅ OrgIdSync completed:', {
			createRoleOrgId: createRoleOrgId,
			inviteOrgId: INVITE_ORG_ID,
		});
	}, []);

	return null;
}