import { fetchData } from "@/utils/fetchData";

/**
 * Payload for creating a project based on Swagger spec
 */
export interface CreateProjectPayload {
  title: string;
  description: string;
  deadline: string;      // Expected format: "2026-03-30T11:38:21.143Z"
  dueDate: string | null;       // Expected format: "2026-03-30T11:38:21.143Z"
  organizationId: string;
  userIds: string[];
}

/**
 * Response structure for a successful project creation
 */
export interface ProjectResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    id: string;
    title: string;
    description: string;
    deadline: string;
    dueDate: string;
    organizationId: string;
    createdAt: string;
    createdBy: string;
  };
}

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

/**
 * Consumes the POST /api/v1/projects endpoint
 */
export const createProject = async (payload: CreateProjectPayload): Promise<ProjectResponse | null> => {
  return await fetchData<ProjectResponse>(`${BASE_URL}/api/v1/projects`, {
    method: "POST",
    body: JSON.stringify(payload),
    // skipCurrentDayFilter is helpful here because your fetchData 
    // adds date params to GET requests by default.
    skipCurrentDayFilter: true, 
  });
};

// export const createTask = async (values: Omit<Task, 'id' | 'completed'>) => {
//   const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
 
//   const endpoint = `${BASE_URL}/api/v1/tasks`;
 
//   return fetchData(endpoint, {
//     method: "POST",
//     body: JSON.stringify(values),
//   });
// };
 
