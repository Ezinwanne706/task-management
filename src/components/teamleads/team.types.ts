export interface InviteTeamLeadPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  organizationId: string;
  roleId: string;
}

export interface InviteTeamLeadFormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  roleTitle?: string;
  department?: string;
}

export interface InviteTeamLeadResponse {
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