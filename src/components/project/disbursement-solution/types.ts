// export interface MockTask {
// 	id: number;
// 	task: string; // Note: field name is 'task'
// 	status: 'To-do' | 'In Progress' | 'Completed';
// 	priority: 'Low' | 'Mid' | 'High';
// 	deadline: string;
// 	type: 'Personal' | 'Project';
// }

// // This matches what your components expect
// export interface ComponentTask {
// 	id: number;
// 	title: string; // Component expects 'title'
// 	owner: string;
// 	status: 'To-do' | 'Completed' | 'Overdue' | 'In Progress';
// 	priority: 'Low' | 'Mid' | 'High';
// 	deadline: string;
// 	isRelativeDeadline?: boolean;
// }

// export interface Member {
// 	name: string;
// 	role: string;
// 	avatar: string;
// 	email: string;
// 	image?: string;
// 	projects?: any[];
// }

// export interface ProjectFile {
// 	name: string;
// 	size: string;
// }

// export interface Comment {
// 	user: string;
// 	time: string;
// 	text: string;
// 	avatar?: string;
// }
// export interface Task {
// 	id: number;
// 	title: string;
// 	owner?: { name: string; avatar: string };
// 	status: 'To-do' | 'Completed' | 'Overdue' | 'In Progress';
// 	priority: 'High' | 'Mid' | 'Low';
// 	deadline: string;
// 	isRelativeDeadline?: boolean;
// }

// export interface ProjectStats {
// 	completedTasks: number;
// 	ongoingTasks: number;
// 	dueSoon: number;
// }

// export interface DisbursementSolutionProps {
// 	tasks: ComponentTask[];
// 	members: Member[];
// 	files: ProjectFile[];
// 	comments: Comment[];
// 	stats: ProjectStats;
// 	projectName?: string;
// 	projectDescription?: string;
// 	deadline?: string;
// 	priority?: 'High' | 'Mid' | 'Low';
// }

// export interface NewTaskModalProps {
// 	isOpen: boolean;
// 	onClose: () => void;
// 	onCreate: (taskData: any) => void;
// 	initialData?: ComponentTask | null;
// }
