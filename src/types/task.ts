// src/types/task.ts

export interface Task {
  id?: string;
  title: string;
  description: string;
  deadline: string;
  overdue: boolean;
  taskStatus: "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
  taskType: "PERSONAL" | "PROJECT";
  taskPriority: "LOW" | "MEDIUM" | "HIGH";
  projectId: string;
  userId?: string;
  assigneeIds: string[];
  isCompleted?: boolean;
}