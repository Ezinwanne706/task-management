// import Cookies from "js-cookie";

// export const resendUserInvite = async (values: {
//   invitationId: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   phoneNumber: string;
//   roleId: string;
//   merchantId?: string;
// }) => {
//   const resendUserInviteData = {
//     ...values,
//   };

//   const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

//   const endpoint = `${BASE_URL}/api/v1/UserManagement/invitation/update-invitation`;

//   const token = Cookies.get("accessToken");

//   const response = await fetch(endpoint, {
//     method: "PUT",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(resendUserInviteData),
//   });
//   const contentType = response.headers.get("content-type");

//   if (!response.ok) {
//     if (contentType && contentType.includes("application/json")) {
//       const text = await response.text();
//       if (text) {
//         const errorData = JSON.parse(text);

//         throw new Error(errorData.message || "Something went wrong");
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

//   return response;
// };
