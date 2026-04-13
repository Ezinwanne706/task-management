import { fetchData } from "@/utils/fetchData";

export const deleteComment = async (id: string) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const url = `${BASE_URL}/api/v1/comments/${id}`;

    const response = await fetchData<any>(url, {
      method: "DELETE",
      cache: "no-store",
    });

    return {
      success: !!response,
      message: response?.message || "Comment deleted",
    };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};