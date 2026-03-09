// import Cookies from "js-cookie";

// interface GetAllRolesValues {
//   merchantId?: string;
//   pagenumber?: number | null;
//   pagesize?: number | null;
//   filters?: { [key: string]: string } | null;
// }

// export const getAllRoles = async (values: GetAllRolesValues) => {
//   const { merchantId, pagenumber, pagesize, filters } = values;
//   const BASE_URL = process.env.NEXT_PUBLIC_REPORTS_API_BASE_URL;

//   const queryParams = new URLSearchParams({
//     merchantId: String(merchantId),
//     pagenumber: String(pagenumber),
//     pagesize: String(pagesize),
//     ...filters,
//   });

//   const query = queryParams.toString();

//   if (filters) {
//     Object.entries(filters).forEach(([key, value]) => {
//       if (value) {
//         queryParams.append(key, value);
//       }
//     });
//   }

//   const endpoint = `${BASE_URL}/api/v1/reports/role-permissions/merchant?${query}`;
//   const token = Cookies.get("accessToken");

//   const response = await fetch(endpoint, {
//     method: "GET",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//   });

//   if (!response.ok) {
//     const errorData = await response.json().catch(() => ({}));
//     throw new Error(errorData.message || `Error: ${response.statusText}`);
//   }

//   const data = await response.json();

//   return {
//     items: data.data.items || [],
//     currentPage: data.data.currentPage || 0,
//     totalItems: data.data.totalItems || 0,
//     pagesize: data.data.pageSize || 0,
//     totalPages: data.data.totalPages || 0,
//   };
// };
