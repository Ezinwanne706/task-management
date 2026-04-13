import { fetchData } from "@/utils/fetchData";

/**
 * Fetches a single user's details by their unique ID.
 * API Endpoint: GET /api/v1/users/{id}
 */
export async function getOneUserAction(userId: string) {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

    if (!userId) {
        return { 
            success: false, 
            message: "User ID is required" 
        };
    }

    const url = `${reportingBase}/api/v1/users/${userId}`;

    try {
        const response = await fetchData<any>(url, {
            method: 'GET',
            headers: { 
                'Content-Type': 'application/json',
                // Add any auth headers if required by your utility
            },
            cache: 'no-store' // Ensures we get the latest profile data
        });

        // Consistent return structure based on your previous logs
        return {
            success: response?.status === true || response?.statusCode === 200,
            data: response?.data || null,
            message: response?.message || "User fetched successfully",
            statusCode: response?.statusCode || 200
        };

    } catch (error: any) {
        console.error(`Error fetching user ${userId}:`, error);
        return { 
            success: false, 
            status: false,
            message: error.message || "Failed to fetch user details",
            error: error
        };
    }
}