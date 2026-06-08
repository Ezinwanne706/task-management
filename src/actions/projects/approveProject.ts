import { fetchData } from "@/utils/fetchData";

export interface approveProjectPayload {
reason?: string;
}

export const approveProject = async (projectId: string, payload: approveProjectPayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<any>(`${BASE_URL}/api/v1/projects/${projectId}/approve`, {
    method: "POST", 
    body: JSON.stringify(payload),
  });

  
};