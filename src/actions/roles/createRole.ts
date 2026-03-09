// import Cookies from "js-cookie";

// export const createRole = async (values: {
//   merchantId: string;
//   name: string;
//   permissions: { permissionName: string }[];
// }) => {
//   const createRoleData = {
//     ...values,
//   };

//   const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

//   const endpoint = `${BASE_URL}/api/v1/UserManagement/role/create-role`;

//   const token = Cookies.get("accessToken");

//   const response = await fetch(endpoint, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(createRoleData),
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

//   return null;
// };
