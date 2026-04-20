/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from "@/utils/fetchData";

export interface deleteMemberPayload {
  userIds: string[];
}

export const deleteMember = async (projectId: string, payload: deleteMemberPayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

  if (!BASE_URL) {
    throw new Error("NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL is not defined");
  }
  
  const url = `${BASE_URL}/api/v1/projects/${projectId}/members`;

  return await fetchData<unknown>(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store", 
  });
};