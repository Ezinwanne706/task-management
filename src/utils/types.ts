
export interface Task {
  id?: string; // Optional because new tasks don't have an ID yet
  title: string;
  description: string;
  deadline: string;        // "2026-03-30T10:38:14.903Z"
  overdue: string;         // Added to match your Swagger
  taskStatus: 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE'; 
  taskType: 'PERSONAL' | 'PROJECT'; 
  taskPriority: 'LOW' | 'MEDIUM' | 'HIGH'; 
  projectId: string;
  userId?:string;
  assigneeIds: string[];   // Changed to non-optional array per Swagger
  completed?: boolean;     // UI helper, keep if your frontend uses it
}

// 2. The API Response wrapper
export interface ApiResponse<T> {
  data: T;
  message: string;
  status: boolean;
  statusCode: number;
}

// types/auth.types.ts

// ==================== Create Account ====================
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

// ==================== Create Organization ====================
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

// ==================== Signup Staff (Invited User) ====================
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

// ==================== Send Email Verification ====================
export interface SendEmailVerificationPayload {
  email: string;
}

export interface SendEmailVerificationResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: null;
}

// ==================== Verify Email ====================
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

// ==================== Invite User ====================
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

// ==================== Department & Role Types ====================
export interface Department {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions?: string[];
  organizationId: string;
}

// ==================== Common ====================
export interface ApiError {
  statusCode: number;
  status: boolean;
  message: string;
  data: null;
}