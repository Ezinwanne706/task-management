import Cookies from "js-cookie";

export const getUserInvites = async (values: {
  currentPage?: number;
  pageSize?: number;
  search?: string; 
  status?: string;
  userType?: 'PLATFORM'| 'PLATFORMSTAFF'| 'MANAGEMENT' | 'ORGANIZATIONSTAFF'| 'MANAGEMENTSTAFF' | 'USER'| 'ORGANIZATION'| 'TEAMLEAD' |'TEAMMEMBER';
  organizationId?: string;
  email?: string;
  departmentId?: string;
  roleId?: string;
  filters?: { [key: string]: string };
}) => {
  const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
  const token = Cookies.get("accessToken"); 
  const queryParams = new URLSearchParams();

  // Pagination defaults
  queryParams.append('currentPage', String(values?.currentPage || 1));
  queryParams.append('pageSize', String(values?.pageSize || 10)); 

  // Standard Parameter Mapping
  if (values?.status) queryParams.append('status', values.status);
  if (values?.organizationId) queryParams.append('organizationId', values.organizationId);
  if (values?.departmentId) queryParams.append('departmentId', values.departmentId);
  if (values?.roleId) queryParams.append('roleId', values.roleId);
  if (values?.search) queryParams.append('search', values.search);
  
  // Specific Invite Parameters (Sanitized to avoid "undefined" string errors)
  if (values?.email) queryParams.append('email', values.email);
  if (values?.userType) queryParams.append('userType', values.userType);

  // Dynamic Filters
  if (values?.filters) {
    Object.entries(values.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });
  }

  const endpoint = `${BASE_URL}/api/v1/user-invites?${queryParams.toString()}`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`
    );
  }

  const data = await response.json();

  return {
    items: data.data.userInvites || [],
    currentPage: data.data.currentPage || 1,
    totalItems: data.data.totalCount || 0,
    pageSize: data.data.pageSize || 10,
    totalPages: data.data.totalPages || 1,
  };
};