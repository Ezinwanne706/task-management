
import { fetchData } from "@/utils/fetchData";

export interface declineProjectPayload {
reason?: string;
}

export const declineProject = async (projectId: string, payload: declineProjectPayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<any>(`${BASE_URL}/api/v1/projects/${projectId}/decline`, {
    method: "POST", 
    body: JSON.stringify(payload),
  });
};