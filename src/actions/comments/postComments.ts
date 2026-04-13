/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from "@/utils/fetchData";

export interface CreateCommentParams {
  userId: string;
  projectId: string;
  comment: string;
}


export const createComment = async (payload: { projectId: string; userId: string; comment: string }) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const url = `${BASE_URL}/api/v1/comments`;

    const response = await fetchData<any>(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload), // Explicitly stringify the payload
    });

    return {
      success: !!response,
      data: response,
    };
  } catch (error) {
    return { success: false };
  }
};
