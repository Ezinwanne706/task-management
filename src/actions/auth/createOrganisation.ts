// /* eslint-disable @typescript-eslint/no-explicit-any */
// // actions/organization/createOrganization.ts

// 'use server';

// import { fetchData } from '@/utils/fetchData';
// import Cookies from 'js-cookie';

// export interface CreateOrganizationPayload {
// 	businessName: string;
// 	contactEmail: string;
// 	contactPhoneNumber: string;
// }

// export interface CreateOrganizationResponse {
// 	statusCode: number;
// 	status: boolean;
// 	message: string;
// 	data: {
// 		organizationId: string;
// 		organizationName: string;
// 	} | null;
// }

// // Endpoint from Swagger
// const CREATE_ORGANIZATION_ENDPOINT = '/api/v1/Authentication/create-organisation';

// export async function createOrganization(
// 	payload: CreateOrganizationPayload
// ): Promise<CreateOrganizationResponse> {
// 	try {
// 		console.log('🏢 Creating organization:', payload.businessName);

// 		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

// 		if (!BASE_URL) {
// 			throw new Error('Authentication API base URL not configured');
// 		}

// 		const endpoint = `${BASE_URL}${CREATE_ORGANIZATION_ENDPOINT}`;
// 		console.log('📍 Endpoint:', endpoint);

// 		// Use fetchData - this automatically handles:
// 		// - Adding Bearer token from cookies
// 		// - Error handling
// 		// - Response parsing
// 		const response = await fetchData<CreateOrganizationResponse>(endpoint, {
// 			method: 'POST',
// 			body: JSON.stringify(payload),
// 		});

// 		if (!response) {
// 			throw new Error('No response received from server');
// 		}

// 		if (!response.status) {
// 			throw new Error(response.message || 'Organization creation failed');
// 		}

// 		// Store organization info in cookies AND localStorage
// 		if (typeof window !== 'undefined' && response.data) {
// 			const { organizationId, organizationName } = response.data;
			
// 			// Store in cookies (for middleware/SSR)
// 			if (organizationId) {
// 				Cookies.set('organizationId', organizationId, {
// 					expires: 7,
// 					secure: true,
// 					sameSite: 'lax',
// 					path: '/',
// 				});
// 			}
			
// 			if (organizationName) {
// 				Cookies.set('organizationName', organizationName, {
// 					expires: 7,
// 					secure: true,
// 					sameSite: 'lax',
// 					path: '/',
// 				});
// 			}
			
// 			// Store in localStorage (for client-side access)
// 			localStorage.setItem('organizationId', organizationId || '');
// 			localStorage.setItem('organizationName', organizationName || payload.businessName);
// 			localStorage.setItem('businessName', payload.businessName);
			
// 			// Update userData with organization info
// 			const userDataStr = localStorage.getItem('userData');
// 			if (userDataStr) {
// 				try {
// 					const userData = JSON.parse(userDataStr);
// 					userData.organizationId = organizationId;
// 					userData.organizationName = organizationName || payload.businessName;
// 					localStorage.setItem('userData', JSON.stringify(userData));
// 				} catch (parseError) {
// 					console.warn('Failed to parse userData:', parseError);
// 				}
// 			}
// 		}

// 		console.log('✅ Organization created successfully:', response);
// 		return response;
// 	} catch (error: any) {
// 		console.error('❌ Create organization error:', error);
		
// 		if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
// 			throw new Error('Authentication required. Please log in again.');
// 		}
		
// 		if (error.message?.includes('timeout')) {
// 			throw new Error('Request timeout. Please check your connection.');
// 		}
		
// 		if (error.message?.includes('Failed to fetch')) {
// 			throw new Error('Network error. Cannot reach server.');
// 		}
		
// 		throw new Error(error.message || 'Failed to create organization');
// 	}
// }