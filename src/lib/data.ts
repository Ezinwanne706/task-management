// Define the data structure for our mock API response
export interface DashboardData {
  tasksCompleted: number;
  tasksDueToday: number;
  upcomingDeadlines: number;
  overdueTasks: number;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  status: 'pending' | 'completed' | 'overdue';
}

// // Mock Data Source
// const MOCK_DATA: DashboardData = {
//   tasksCompleted: 42,
//   tasksDueToday: 5,
//   upcomingDeadlines: 12,
//   overdueTasks: 3,
//   tasks: [
//     { id: 't1', title: 'Review Q4 financial report', dueDate: '2025-12-05', status: 'pending' },
//     { id: 't2', title: 'Schedule team kickoff meeting', dueDate: '2025-12-10', status: 'pending' },
//     { id: 't3', title: 'Update client contract template', dueDate: '2025-11-28', status: 'overdue' },
//     { id: 't4', title: 'Prepare project pitch deck', dueDate: '2025-12-05', status: 'pending' },
//     { id: 't5', title: 'Submit expense report', dueDate: '2025-11-01', status: 'completed' },
//   ],
// };

// /**
//  * Simulates fetching dashboard data from an API.
//  * @returns A promise that resolves to the DashboardData object.
//  */
// export async function getDashboardData(): Promise<DashboardData> {
//   // Simulate network latency
//   await new Promise(resolve => setTimeout(resolve, 500)); 
//   return MOCK_DATA;
// }