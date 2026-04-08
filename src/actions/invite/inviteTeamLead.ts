// import Cookies from "js-cookie";

// export const inviteUser = async (values: {
//   merchantId?: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   phoneNumber: string;
//   roleId: string;
// }) => {
//   const inviteUserData = {
//     ...values,
//   };

//   const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

//   const endpoint = `${BASE_URL}/api/v1/UserManagement/invitation/invite-user`;

//   const token = Cookies.get("accessToken");

//   const response = await fetch(endpoint, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(inviteUserData),
//   });

//   const contentType = response.headers.get("content-type");
//   if (!response.ok) {
//     if (contentType && contentType.includes("application/json")) {
//       const text = await response.text();
//       if (text) {
//         const errorData = JSON.parse(text);

//         throw new Error(errorData.message);
//       }
//     }
//     throw new Error(`Error: ${response.statusText}`);
//   }

//   if (contentType && contentType.includes("application/json")) {
//     const text = await response.text();
//     if (text) {
//       return JSON.parse(text);
//     }
//   }

//   return null;
// };

import { fetchData } from "../../utils/fetchData";
import { InviteTeamLeadPayload, InviteTeamLeadResponse } from "@/components/teamleads/team.types";
import Cookies from "js-cookie";

export const inviteTeamLead = async (
  values: Omit<InviteTeamLeadPayload, 'organizationId'>
): Promise<InviteTeamLeadResponse | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  
  // Get organization ID from your auth context/cookie
  const organizationId = Cookies.get("organizationId") || "default-org-id";

  const payload = {
    ...values,
    organizationId,
  };

  console.log("Final API Payload:", payload);

  const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;

  const response = await fetchData<InviteTeamLeadResponse>(endpoint, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return null;
};