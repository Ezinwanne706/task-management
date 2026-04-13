import { fetchData } from "@/utils/fetchData";

export interface addMemberPayload {
  userIds: string[];
}


export const addMember = async (projectId: string, payload: addMemberPayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<any>(`${BASE_URL}/api/v1/projects/${projectId}/members`, {
    method: "POST", 
    body: JSON.stringify(payload),
  });
};