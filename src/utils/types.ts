
export interface Task {
  id?: string; // Optional because new tasks don't have an ID yet
  title: string;
  description: string;
  deadline: string;        // "2026-03-30T10:38:14.903Z"
  overdue: string;         // Added to match your Swagger
  taskStatus: 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE'; 
  taskType: 'PERSONAL' | 'PROJECT'; 
  taskPriority: 'LOW' | 'MEDIUM' | 'HIGH'; 
  projectId: string;
  userId?:string;
  assigneeIds: string[];   // Changed to non-optional array per Swagger
  completed?: boolean;     // UI helper, keep if your frontend uses it
}

// 2. The API Response wrapper
export interface ApiResponse<T> {
  data: T;
  message: string;
  status: boolean;
  statusCode: number;
}