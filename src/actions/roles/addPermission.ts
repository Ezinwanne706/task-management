// // src/actions/roles/addPermission.ts
// import Cookies from "js-cookie";

// export const addPermission = async (roleId: string, permissionName: string) => {
//   const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
//   const orgId = Cookies.get("organizationId") || 'O-8MK40T3K62';
//   const token = Cookies.get("accessToken");

//   const endpoint = `${BASE_URL}/api/v1/UserManagement/role/add-permission`;

//   const requestBody = {
//     roleId: roleId,
//     organizationId: orgId,
//     permissions: [{ permissionName: permissionName }]
//   };

//   console.log('📍 Adding permission:', endpoint);
//   console.log('📦 Request body:', requestBody);

//   const response = await fetch(endpoint, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(requestBody),
//   });

//   const data = await response.json();
//   console.log('📡 Add permission response:', data);

//   if (!response.ok) {
//     throw new Error(data.message || 'Failed to add permission');
//   }

//   return {
//     status: data.status === true,
//     message: data.message || 'Permission added successfully',
//   };
// };