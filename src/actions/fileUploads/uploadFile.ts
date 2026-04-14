/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from "@/utils/fetchData";

export interface UploadFileResponse {
  success: boolean;
  data?: any;
  message?: string;
}

export const uploadProjectFiles = async (
  projectId: string,
  userId: string,
  file: File
): Promise<UploadFileResponse> => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const url = `${BASE_URL}/api/v1/project-files/upload?projectId=${projectId}&userId=${userId}`;

    const formData = new FormData();
    // Use 'file' as the key to match your backend expectation
    formData.append("file", file);

    const response = await fetchData<any>(url, {
      method: "POST",
      body: formData,
      // IMPORTANT: If your fetchData wrapper automatically adds 
      // 'Content-Type': 'application/json', you must override it 
      // or ensure the wrapper handles FormData correctly.
      headers: {
        // 'Content-Type': 'multipart/form-data' <- DO NOT manualy set this either!
        // Let the browser handle it.
      }
    });

    // Check for backend-defined success status
    const isSuccess = response?.status === true || response?.success === true;

    return {
      success: isSuccess,
      data: response?.data || response,
      message: response?.message || "File uploaded successfully",
    };
    
  } catch (error: any) {
    console.error("uploadProjectFiles Error:", error);
    return {
      success: false,
      message: error?.message || "Failed to upload file",
    };
  }
};