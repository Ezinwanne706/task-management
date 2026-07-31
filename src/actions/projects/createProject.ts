import { fetchData } from "@/utils/fetchData";

export interface CreateProjectPayload {
  title: string;
  description: string;
  deadline: string;     
  dueDate: string| null;       
  organizationId: string;
  userIds: string[];
  projectPriority: 'LOW' | 'MEDIUM' | 'HIGH';
  approvalLevelId: string;
}

export interface ProjectResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    users: any;
    members: any;
    slug: string;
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

//const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;


export const createProject = async (payload: CreateProjectPayload): Promise<ProjectResponse | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<ProjectResponse>(`${BASE_URL}/api/v1/projects`, {
    method: "POST",
    body: JSON.stringify(payload),
    skipCurrentDayFilter: true, 
  });
};