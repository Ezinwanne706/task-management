
import { fetchData } from "@/utils/fetchData";

export interface editProjectPayload {
  title: string;
  description: string;
  deadline: string;
  dueDate: string;
}

export const editProject = async (projectId: string, payload: editProjectPayload) => {
  return await fetchData<any>(`/api/v1/projects/${projectId}`, {
    method: "PUT", 
    body: JSON.stringify(payload),
  });
};