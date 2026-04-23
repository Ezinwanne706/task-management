/* eslint-disable @typescript-eslint/no-explicit-any */
// @/actions/fileUploads/deleteFile.ts
import { fetchData } from "@/utils/fetchData";

export const deleteProjectFile = async (fileId: string) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const url = `${BASE_URL}/api/v1/project-files/${fileId}`;

    const response = await fetchData<any>(url, {
      method: "DELETE",
    });

    return {
      success: response?.status ?? false,
      message: response?.message || "File deleted successfully",
    };
  } catch (error: any) {
    return { success: false, message: error.message || "Failed to delete file" };
  }
};