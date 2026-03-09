// import Cookies from "js-cookie";

// export const deleteRole = async (roleId: string) => {
//   const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

//   const endpoint = `${BASE_URL}/api/v1/UserManagement/role/delete-role/${roleId}`;

//   const token = Cookies.get("accessToken");

//   const response = await fetch(endpoint, {
//     method: "DELETE",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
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
//     throw new Error(`HTTP error! status: ${response.status}`);
//   }

//   if (contentType && contentType.includes("application/json")) {
//     const text = await response.text();
//     if (text) {
//       return JSON.parse(text);
//     }
//   }

//   return null;
// };
