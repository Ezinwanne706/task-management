// // src/actions/roles/removePermission.ts
// import Cookies from "js-cookie";

// export const removePermission = async (roleId: string, permissionName: string) => {
//   const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
//   const orgId = Cookies.get("organizationId") || 'O-8MK40T3K62';
//   const token = Cookies.get("accessToken");

//   const endpoint = `${BASE_URL}/api/v1/UserManagement/role/remove-permission`;

//   const requestBody = {
//     roleId: roleId,
//     organizationId: orgId,
//     permissions: [{ permissionName: permissionName }]
//   };

//   console.log('📍 Removing permission:', endpoint);
//   console.log('📦 Request body:', requestBody);

//   const response = await fetch(endpoint, {
//     method: "DELETE",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(requestBody),
//   });

//   const data = await response.json();
//   console.log('📡 Remove permission response:', data);

//   if (!response.ok) {
//     throw new Error(data.message || 'Failed to remove permission');
//   }

//   return {
//     status: data.status === true,
//     message: data.message || 'Permission removed successfully',
//   };
// };