/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from "@/utils/fetchData";

export interface UploadFileResponse {
  success: boolean;
  data?: any;
  message?: string;
}

/**
 * Uploads files to a specific project.
 * POST /api/v1/projects/:projectId/files
 */
export const uploadProjectFiles = async (
  projectId: string,
  files: File[]
): Promise<UploadFileResponse> => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const url = `${reportingBase}/api/v1/projects/${projectId}/files`;

    // 1. Prepare FormData
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file); // Ensure "files" matches your API's expected key
    });

    // 2. Execute Fetch
    const response = await fetchData<any>(url, {
      method: "POST",
      body: formData,
      // fetchData logic handles the Authorization header automatically.
      // We skip manual "Content-Type" because the browser needs to 
      // generate the multipart/form-data boundary.
    });

    return {
      success: !!response,
      data: response?.data || response,
      message: response?.message || "Files uploaded successfully",
    };
  } catch (error: any) {
    console.error("uploadProjectFiles Error:", error);
    return {
      success: false,
      message: error.message || "Failed to upload files",
    };
  }
};

/**
 * Fetches files associated with a project.
 * GET /api/v1/projects/:projectId/files
 */
export const getProjectFiles = async (projectId: string) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const url = `${reportingBase}/api/v1/projects/${projectId}/files`;

    const response = await fetchData<any>(url, {
      method: "GET",
      skipCurrentDayFilter: true, // Keep the URL clean like we did for members
      cache: "no-store",
    });

    return {
      success: !!response,
      data: response?.data || [],
    };
  } catch (error: any) {
    return { success: false, data: [] };
  }
};