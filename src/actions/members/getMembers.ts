// import { fetchData } from "@/utils/fetchData";

// export interface GetMembersParams {
//   projectId: string;
//   pageSize?: number;    // ✅ Added this
//   currentPage?: number; // ✅ Added this
//   userId: string;
//   organizationId: string;
// }

// // @/actions/members/getMembers.ts
// export const getMembers = async (params: Partial<GetMembersParams>) => {
//   try {
//     const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
//     const query = new URLSearchParams();
    
//     // Dynamically add only the parameters that are provided
//     if (params.userId) query.append("userId", params.userId);
//     if (params.projectId) query.append("projectId", params.projectId);
//     if (params.organizationId) query.append("organizationId", params.organizationId);
    
//     // Pagination defaults
//     query.append("pageSize", (params.pageSize || 100).toString());
//     query.append("currentPage", (params.currentPage || 1).toString());

//     const url = `${reportingBase}/api/v1/project-members?${query.toString()}`;

//     const response = await fetchData<any>(url, {
//       method: "GET",
//       headers: { "accept": "application/json" },
//       skipCurrentDayFilter: true, 
//       cache: "no-store",
//     });

//     return {
//       success: !!response && (response.status === true || response.statusCode === 200),
//       data: response?.data?.items || [], 
//       total: response?.data?.total || 0
//     };
//   } catch (error: any) {
//     console.error("Error in getMembers:", error);
//     return { success: false, data: [], total: 0 };
//   }
// };