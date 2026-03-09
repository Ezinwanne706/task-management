// import Cookies from "js-cookie";

// export const getAllInvitedUsers = async (values: {
//   merchantId?: string;
//   pagenumber?: number;
//   pagesize?: number;
//   filters: { [key: string]: string };
// }) => {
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

//   const endpoint = `${BASE_URL}/api/v1/reports/users-invitation/merchant-users?${query}`;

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
//     throw new Error(
//       errorData.message || `HTTP error! status: ${response.status}`
//     );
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
