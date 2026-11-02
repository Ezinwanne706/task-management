// src/types/auth.ts

export interface CreateAccountPayload {
  adminFirstName: string;
  adminLastName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface CreateAccountResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: Array<{ code: string; description: string }> | null;
}

export interface CreateOrganizationPayload {
  businessName: string;
  contactEmail: string;
  contactPhoneNumber: string;
}

export interface CreateOrganizationResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    organizationId: string;
    organizationName: string;
  } | null;
}

export interface SignupStaffPayload {
  invitationCode: string;
  password: string;
}

export interface SignupStaffResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    userId: string;
    email: string;
    accessToken?: string;
    refreshToken?: string;
  } | null;
}

export interface SendEmailVerificationPayload {
  email: string;
}

export interface SendEmailVerificationResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: null;
}

export interface VerifyEmailPayload {
  email: string;
  token: string;
}

export interface VerifyEmailResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: null;
}

export interface InviteUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  organizationId: string;
  departmentId: string;
  roleId: string;
}

export interface InviteUserResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    organizationId: string;
    phoneNumber: string;
    organizationName: string;
    roleId: string;
  };
}