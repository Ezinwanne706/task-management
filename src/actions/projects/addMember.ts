import { fetchData } from "@/utils/fetchData";

export interface addMemberPayload {
  userIds: string[];
}

export const addMember = async (projectId: string, payload: addMemberPayload) => {
  return await fetchData<any>(`/api/v1/projects/${projectId}/members`, {
    method: "POST", 
    body: JSON.stringify(payload),
  });
};