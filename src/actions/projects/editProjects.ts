
import { fetchData } from "@/utils/fetchData";

export interface editProjectPayload {
  title?: string;
  description?: string;
  deadline?: string;
  dueDate?: string;
}

export const editProject = async (projectId: string, payload: editProjectPayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<any>(`${BASE_URL}/api/v1/projects/${projectId}`, {
    method: "PUT", 
    body: JSON.stringify(payload),
  });
};