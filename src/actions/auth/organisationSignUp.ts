/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '@/utils/fetchData';

export interface OrganisationSignupPayload {
  businessName: string;
  contactEmail: string;
  firstName: string;
  lastName: string;
  password: string;
  phoneNumber: string;
}

export interface OrganisationSignupResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    id: string;
    businessName: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    organisationId: string;
    accessToken?: string;
    refreshToken?: string;
  };
}

export const organisationSignup = async (
  values: OrganisationSignupPayload
): Promise<OrganisationSignupResponse> => {
  try {
    console.log('🏢 Organisation Signup - Payload:', {
      businessName: values.businessName,
      contactEmail: values.contactEmail,
      firstName: values.firstName,
      lastName: values.lastName,
      phoneNumber: values.phoneNumber,
      password: '********'
    });

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    
    if (!BASE_URL) {
      throw new Error('Authentication API base URL not configured');
    }

    const endpoint = `${BASE_URL}/api/v1/Authentication/organisation-signup`;
    console.log('📍 Endpoint:', endpoint);

    // Use fetchData - public endpoint
    const response = await fetchData<OrganisationSignupResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(values),
    });

    if (!response) {
      throw new Error('No response received from server');
    }

    console.log('✅ Organisation Signup Response:', response);
    return response;

  } catch (error: any) {
    console.error('❌ Organisation Signup Error:', error);
    
    if (error.message?.includes('email already exists')) {
      throw new Error('This email is already registered. Please login instead.');
    }
    if (error.message?.includes('business name')) {
      throw new Error('This business name is already taken.');
    }
    if (error.message?.includes('phone')) {
      throw new Error('This phone number is already registered.');
    }
    
    throw error;
  }
};