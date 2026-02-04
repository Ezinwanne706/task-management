// app/projects/disbursement-solution/components/types.ts
export interface Task {
  id: number;
  title: string;
  owner: string;
  status: 'To-do' | 'Completed' | 'Overdue' | 'In Progress';
  priority: 'Low' | 'Mid' | 'High';
  deadline: string;
}

export interface Member {
  name: string;
  role: string;
  avatar: string;
}

export interface ProjectFile {
  name: string;
  size: string;
}

export interface Comment {
  user: string;
  time: string;
  text: string;
}

export interface ProjectStats {
  completedTasks: number;
  ongoingTasks: number;
  dueSoon: number;
}

export interface DisbursementSolutionProps {
  tasks: Task[];
  members: Member[];
  files: ProjectFile[];
  comments: Comment[];
  stats: ProjectStats;
}

export interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (taskData: FormData) => void;
} 