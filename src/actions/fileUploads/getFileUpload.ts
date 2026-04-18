import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export const getProjectFilesUploaded = async (id: string) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");
    const url = `${reportingBase}/api/v1/project-files/${id}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      skipCurrentDayFilter: true, 
      cache: "no-store",
    });

    const isSuccess = response?.status === true || response?.statusCode === 200;

    return {
      success: isSuccess,
      data: response?.data || null,
      message: response?.message || (isSuccess ? "Success" : "Failed to fetch file")
    };
  } catch (error: any) {
    console.error("Error fetching project file:", error);
    return { 
      success: false, 
      data: null, 
      message: error.message || "An unexpected error occurred" 
    };
  }
};