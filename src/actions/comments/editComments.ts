import { fetchData } from "@/utils/fetchData";

interface EditCommentParams {
  id: string;        // The comment ID from the path
  comment: string;   // The updated text body
  userId: string;    // REQUIRED by your API
  projectId: string; // REQUIRED by your API
}

export const editComment = async ({ id, comment, userId, projectId }: EditCommentParams) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const url = `${BASE_URL}/api/v1/comments/${id}`;

    const response = await fetchData<any>(url, {
      method: "PUT",
      body: JSON.stringify({
        userId,     // Added
        projectId,  // Added
        comment,    // The actual edit
      }),
      cache: "no-store",
    });

    return {
      success: !!response,
      data: response?.data || response,
      message: response?.message || "Comment updated successfully",
    };
  } catch (error: any) {
    console.error("Edit Comment Error:", error);
    return {
      success: false,
      message: error.message || "Failed to update comment",
    };
  }
};