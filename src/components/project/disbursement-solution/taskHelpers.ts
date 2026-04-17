// import { MockTask, ComponentTask, Member } from './types';
// import { mockLeads } from './SidebarSections/memberHelpers';

// // Convert mock task (from leads data) to component task format
// export const mockTaskToComponentTask = (
//   mockTask: MockTask, 
//   ownerName: string = 'Unknown',
//   ownerAvatar?: string
// ): ComponentTask => {
//   // Map the status
//   let componentStatus: ComponentTask['status'] = 'To-do';
//   if (mockTask.status === 'Completed') componentStatus = 'Completed';
//   else if (mockTask.status === 'In Progress') componentStatus = 'In Progress';

//   return {
//     id: mockTask.id,
//     title: mockTask.task, // Map 'task' to 'title'
//     owner: ownerName,
//     status: componentStatus,
//     priority: mockTask.priority,
//     deadline: mockTask.deadline,
//     isRelativeDeadline: false,
//   };
// };

// // Convert array of mock tasks
// export const mockTasksToComponentTasks = (
//   mockTasks: MockTask[],
//   ownerName: string = 'Unknown',
//   ownerAvatar?: string
// ): ComponentTask[] => {
//   return mockTasks.map(task => mockTaskToComponentTask(task, ownerName, ownerAvatar));
// };

// // Get project by name from mockLeads
// export const getProjectFromLeads = (projectName: string) => {
//   for (const lead of mockLeads) {
//     // Check if projects exists before trying to find
//     if (lead.projects && Array.isArray(lead.projects)) {
//       const project = lead.projects.find((p: { name: string }) => p.name === projectName);
//       if (project) {
//         return {
//           project,
//           leadName: lead.name,
//           leadAvatar: lead.avatar, // Use avatar, not image
//         };
//       }
//     }
//   }
//   return null;
// };

// // Get members by emails
// export const getMembersByEmails = (emails: string[]): Member[] => {
//   if (!emails || emails.length === 0) return [];
  
//   // Map emails to members from mockLeads
//   const members: Member[] = [];
  
//   for (const email of emails) {
//     const lead = mockLeads.find(l => l.email === email);
//     if (lead) {
//       members.push({
//         name: lead.name,
//         role: lead.role,
//         avatar: lead.avatar, // Use avatar, not image
//         email: lead.email,
//         // Remove image and projects as they're not in the Member type
//       });
//     }
//   }
  
//   return members;
// };

// // Get a single member by email
// export const getMemberByEmail = (email: string): Member | undefined => {
//   const lead = mockLeads.find(l => l.email === email);
//   if (lead) {
//     return {
//       name: lead.name,
//       role: lead.role,
//       avatar: lead.avatar,
//       email: lead.email,
//     };
//   }
//   return undefined;
// };