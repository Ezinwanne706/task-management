// /* eslint-disable @typescript-eslint/no-explicit-any */

// export interface Task {
//   id: number;
//   task: string;
//   status: 'To-do' | 'In Progress' | 'Completed';
//   priority: 'Low' | 'Mid' | 'High';
//   deadline: string;
//   type: 'Personal' | 'Project';  
// }

// export interface Project {
//   title: any;
//   slug: any;
//   createdBy: any;
//   status: string;
//   id: number;
//   name: string;
//   description: string; 
//   people: string[];
//   tasks: Task[];
//   progress: number;
//   startDate: string;
//   deadline: string;
//   priority: 'Low' | 'Mid' | 'High'; 
// }

// export interface Lead {
//   id: number;
//   name: string;
//   role: string;
//   department: string; 
//   members: number;
//   activeProjects: number;
//   projectsOverdue: number;
//   completionRate: string;
//   email: string;
//   phone: string;
//   state: string;
//   country: string;
//   teamMembers: { name: string; role: string }[];
//   onTimeDelivery: string;
//   efficiencyRate: string;
//   projects: Project[];
//   image: string;
//   points: number; 
// }

// export const mockLeads: Lead[] = [
//   { 
//     id: 1, 
//     name: 'Chinedum Odii', 
//     role: 'Lead, IT Innovation', 
//     department: 'Technology',  
//     members: 5, 
//     activeProjects: 3, 
//     projectsOverdue: 1, 
//     completionRate: '85%', 
//     email: 'chinedum.odii@redtechlimited.com', 
//     phone: '0809452734', 
//     state: 'Lagos', 
//     country: 'Nigeria',
//     onTimeDelivery: '90%',
//     efficiencyRate: '88%',
//     teamMembers: [
//       { name: 'Peter Cheche', role: 'Senior Developer' },
//       { name: 'Onyekachi Nwogobia', role: 'Frontend Developer' },
//       { name: 'Chigozim Mogbolu', role: 'Backend Developer' },
//       { name: 'Emmanuel Sam', role: 'UI/UX Designer' },
//       { name: 'Fatima Bala', role: 'QA Tester' }
//     ],
//     projects: [
//       {
//         id: 1,
//         name: 'E-commerce Platform',
//         description: 'A comprehensive online shopping platform for RedTech Limited to enhance customer experience and sales.',
//         people: ['Chinedum Odii', 'Busola Alao', 'David Akindele', 'Abigail Odutayo'],
//         tasks: [
//           { id: 1, task: 'Set up project repository', status: 'Completed', priority: 'High', deadline: '2026-02-05', type: 'Project' },
//           { id: 2, task: 'Design database schema', status: 'Completed', priority: 'High', deadline: '2026-09-10', type: 'Project' },
//           { id: 3, task: 'Implement user authentication', status: 'In Progress', priority: 'Mid', deadline: '2026-02-05', type: 'Project' },
//           { id: 4, task: 'Create product listing page', status: 'To-do', priority: 'Mid', deadline: '2026-02-06', type: 'Project' },
//           { id: 5, task: 'Integrate payment gateway', status: 'To-do', priority: 'Low', deadline: '2026-10-01', type: 'Project' },
//           { id: 6, task: 'Review Personal code standards', status: 'To-do', priority: 'Low', deadline: '2026-09-15', type: 'Personal' },
//           { id: 7, task: 'Build ProTrack', status: 'In Progress', priority: 'Low', deadline: '2026-09-15', type: 'Personal' }
//         ],
//         progress: 70,
//         startDate: '2026-09-01',
//         deadline: '2026-10-15',
//         priority: 'High',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       },
//       {
//         id: 14,
//         name: 'E-commerce Platform Extended',
//         description: 'An extended version of the e-commerce platform with additional features for scalability.',
//         people: ['Chinedum Odii', 'Busola Alao', 'David Akindele', 'Abigail Odutayo'],
//         tasks: [
//           { id: 11, task: 'Set up project repository', status: 'Completed', priority: 'High', deadline: '2026-02-05', type: 'Project' },
//           { id: 21, task: 'Design database schema', status: 'Completed', priority: 'High', deadline: '2026-09-10', type: 'Project' },
//           { id: 31, task: 'Implement user authentication', status: 'In Progress', priority: 'Mid', deadline: '2026-02-05', type: 'Project' },
//           { id: 41, task: 'Create product listing page', status: 'To-do', priority: 'Mid', deadline: '2026-02-06', type: 'Project' },
//           { id: 51, task: 'Integrate payment gateway', status: 'To-do', priority: 'Low', deadline: '2026-10-01', type: 'Project' },
//           { id: 61, task: 'Review Personal code standards', status: 'To-do', priority: 'Low', deadline: '2026-09-15', type: 'Personal' },
//           { id: 71, task: 'Build ProTrack', status: 'In Progress', priority: 'Low', deadline: '2026-09-15', type: 'Personal' }
//         ],
//         progress: 70,
//         startDate: '2026-09-01',
//         deadline: '2026-10-15',
//         priority: 'High',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       }
//     ],
//     image: '/Profile-3.svg',
//     points: 200 
//   },
//   { 
//     id: 2, 
//     name: 'Busola Alao', 
//     role: 'Lead, Human Resources', 
//     department: 'Human Resources', 
//     members: 4, 
//     activeProjects: 2, 
//     projectsOverdue: 0, 
//     completionRate: '68%', 
//     email: 'busola.alao@redtechlimited.com', 
//     phone: '0801234567', 
//     state: 'Lagos', 
//     country: 'Nigeria',
//     onTimeDelivery: '95%',
//     efficiencyRate: '90%',
//     teamMembers: [
//       { name: 'Oluwatofunmi Bimpe', role: 'Admin' },
//       { name: 'Henry Ekett', role: 'Assistnat Admin' },
//       { name: 'Oluchi Badamosi', role: 'Liason' },
//       { name: 'Tunde Bidemi', role: 'Intern' }
//     ],
//     projects: [
//       {
//         id: 1,
//         name: 'Staff Expansion',
//         description: 'Recruiting additional staff to support business growth.',
//         people: ['Busola Alao', 'David Akindele', 'Abigail Odutayo'],
//         tasks: [
//           { id: 1, task: 'Create Application', status: 'Completed', priority: 'High', deadline: '2026-09-08', type: 'Personal' },
//           { id: 2, task: 'Send out Application', status: 'Completed', priority: 'Mid', deadline: '2026-09-12', type: 'Project' },
//           { id: 3, task: 'Carry out interviews', status: 'In Progress', priority: 'High', deadline: '2026-09-22', type: 'Personal' },
//           { id: 4, task: 'Carry out second interviews', status: 'To-do', priority: 'Low', deadline: '2026-09-28', type: 'Project' }
//         ],
//         progress: 65,
//         startDate: '2026-09-01',
//         deadline: '2026-10-01',
//         priority: 'Mid',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       }
//     ],
//     image: '/Profile.svg',
//     points: 100 
//   },
//   { 
//     id: 3, 
//     name: 'David Akindele', 
//     role: 'Lead, Project Management', 
//     department: 'Project',  
//     members: 6, 
//     activeProjects: 4, 
//     projectsOverdue: 2, 
//     completionRate: '46%', 
//     email: 'david.akindele@redtechlimited.com', 
//     phone: '0904567891', 
//     state: 'Port-Harcourt', 
//     country: 'Nigeria',
//     onTimeDelivery: '80%',
//     efficiencyRate: '82%',
//     teamMembers: [
//       { name: 'Vesna Okereke', role: 'System Analyst' },
//       { name: 'Divine Oba', role: 'Design Specialist' },
//       { name: 'Efezino Nwa', role: 'Data Analyst' },
//       { name: 'Kennedy Ade', role: 'Asset Analyst' },
//       { name: 'Quadri Bola', role: 'Survey Analyst' },
//       { name: 'Funmi Lola', role: 'Campaign Analyst' }
//     ],
//     projects: [
//       {
//         id: 1,
//         name: 'Installation of Perimeter Illumination at Agbada',
//         description: 'Installing of security lights and other tools at Agbada well head.',
//         people: ['David Akindele', 'Busola Alao', 'Chinedum Odii', 'Abigail Odutayo'],
//         tasks: [
//           { id: 1, task: 'Design tools', status: 'Completed', priority: 'High', deadline: '2026-09-03', type: 'Project' },
//           { id: 2, task: 'Scouting of Agbada site', status: 'Completed', priority: 'Mid', deadline: '2026-09-07', type: 'Personal' },
//           { id: 3, task: 'Production of tools', status: 'In Progress', priority: 'Mid', deadline: '2026-09-18', type: 'Project' },
//           { id: 4, task: 'Schedule implementation', status: 'To-do', priority: 'Low', deadline: '2026-09-25', type: 'Personal' },
//           { id: 5, task: 'Implementation', status: 'To-do', priority: 'Low', deadline: '2026-10-05', type: 'Project' }
//         ],
//         progress: 50,
//         startDate: '2026-09-01',
//         deadline: '2026-10-10',
//         priority: 'Mid',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       }
//     ],
//     image: '/Profile-3.svg',
//     points: 100 
//   },
//   { 
//     id: 4, 
//     name: 'Abigail Odutayo', 
//     role: 'Lead, Customer Success', 
//     department: 'Customer',  
//     members: 3, 
//     activeProjects: 1, 
//     projectsOverdue: 0, 
//     completionRate: '95%', 
//     email: 'abigail.odutayo@redtechlimited.com', 
//     phone: '0705432178', 
//     state: 'Lagos', 
//     country: 'Nigeria',
//     onTimeDelivery: '98%',
//     efficiencyRate: '93%',
//     teamMembers: [
//       { name: 'Peter Okoro', role: 'Operations Lead' },
//       { name: 'Obianuju Eke', role: 'Logistics Coordinator' },
//       { name: 'Tunde Lawal', role: 'Process Analyst' }
//     ],
//     projects: [
//       {
//         id: 1,
//         name: 'Process Optimization',
//         description: 'Streamlining internal processes to improve efficiency and reduce operational costs.',
//         people: ['Abigail Odutayo', 'Busola Alao', 'David Akindele', 'Chinedum Odii'],
//         tasks: [
//           { id: 1, task: 'Audit current processes', status: 'Completed', priority: 'High', deadline: '2026-09-06', type: 'Project' },
//           { id: 2, task: 'Identify bottlenecks', status: 'Completed', priority: 'Mid', deadline: '2026-09-11', type: 'Project' },
//           { id: 3, task: 'Propose improvements', status: 'In Progress', priority: 'High', deadline: '2026-09-21', type: 'Personal' },
//           { id: 4, task: 'Implement changes', status: 'To-do', priority: 'Mid', deadline: '2026-09-30', type: 'Personal' }
//         ],
//         progress: 80,
//         startDate: '2026-09-01',
//         deadline: '2026-10-05',
//         priority: 'High',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       }
//     ],
//     image: '/Profile.svg',
//     points: 100 
//   },
//   { 
//     id: 5, 
//     name: 'Quadri Raufu', 
//     role: 'Lead, Lifecycle Operations', 
//     department: 'Lifecycle',  
//     members: 5, 
//     activeProjects: 3, 
//     projectsOverdue: 1, 
//     completionRate: '85%', 
//     email: 'quadri.raufu@redtechlimited.com', 
//     phone: '0809452734', 
//     state: 'Port Harcourt', 
//     country: 'Nigeria',
//     onTimeDelivery: '90%',
//     efficiencyRate: '88%',
//     teamMembers: [
//       { name: 'Peter Cheche', role: 'Senior Developer' },
//       { name: 'Onyekachi Nwogobia', role: 'Frontend Developer' },
//       { name: 'Chigozim Mogbolu', role: 'Backend Developer' },
//       { name: 'Emmanuel Sam', role: 'UI/UX Designer' },
//       { name: 'Fatima Bala', role: 'QA Tester' }
//     ],
//     projects: [
//       {
//         id: 1,
//         name: 'IOMC Deployment',
//         description: 'A comprehensive online shopping platform for RedTech Limited to enhance customer experience and sales.',
//         people: ['Chinedum Odii', 'Busola Alao', 'David Akindele', 'Abigail Odutayo'],
//         tasks: [
//           { id: 1, task: 'Set up project repository', status: 'Completed', priority: 'High', deadline: '2026-09-05', type: 'Project' },
//           { id: 2, task: 'Design database schema', status: 'Completed', priority: 'High', deadline: '2026-09-10', type: 'Project' },
//           { id: 3, task: 'Implement user authentication', status: 'In Progress', priority: 'Mid', deadline: '2026-09-20', type: 'Project' },
//           { id: 4, task: 'Create product listing page', status: 'To-do', priority: 'Mid', deadline: '2026-09-25', type: 'Project' },
//           { id: 5, task: 'Integrate payment gateway', status: 'To-do', priority: 'Low', deadline: '2026-10-01', type: 'Project' },
//           { id: 6, task: 'Review Personal code standards', status: 'To-do', priority: 'Low', deadline: '2026-09-15', type: 'Personal' }
//         ],
//         progress: 70,
//         startDate: '2026-09-01',
//         deadline: '2026-10-15',
//         priority: 'High',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       }
//     ],
//     image: '/Profile-3.svg',
//     points: 100 
//   },
//   { 
//     id: 6, 
//     name: 'Obianuju Eke', 
//     role: 'Lead, Admin', 
//     department: 'Administrative',  
//     members: 4, 
//     activeProjects: 2, 
//     projectsOverdue: 0, 
//     completionRate: '68%', 
//     email: 'obianuju.eke@redtechlimited.com', 
//     phone: '0801234567', 
//     state: 'Port Harcourt', 
//     country: 'Nigeria',
//     onTimeDelivery: '95%',
//     efficiencyRate: '90%',
//     teamMembers: [
//       { name: 'Oluwatofunmi Bimpe', role: 'Admin' },
//       { name: 'Henry Ekett', role: 'Assistnat Admin' },
//       { name: 'Oluchi Badamosi', role: 'Liason' },
//       { name: 'Tunde Bidemi', role: 'Intern' }
//     ],
//     projects: [
//       {
//         id: 1,
//         name: 'Brand Redesign',
//         description: 'Revamping the company brand to improve visual identity and market positioning.',
//         people: ['Busola Alao', 'David Akindele', 'Abigail Odutayo'],
//         tasks: [
//           { id: 1, task: 'Research brand guidelines', status: 'Completed', priority: 'High', deadline: '2026-09-08', type: 'Personal' },
//           { id: 2, task: 'Create mood boards', status: 'Completed', priority: 'Mid', deadline: '2026-09-12', type: 'Project' },
//           { id: 3, task: 'Design logo variations', status: 'In Progress', priority: 'High', deadline: '2026-09-22', type: 'Personal' },
//           { id: 4, task: 'Prepare presentation', status: 'To-do', priority: 'Low', deadline: '2026-09-28', type: 'Project' }
//         ],
//         progress: 65,
//         startDate: '2026-09-01',
//         deadline: '2026-10-01',
//         priority: 'Mid',
//         title: undefined,
//         slug: undefined,
//         createdBy: undefined,
//         status: ""
//       }
//     ],
//     image: '/Profile.svg',
//     points: 100 
//   },
  // { 
  //   id: 7, 
  //   name: 'David Akindele', 
  //   role: 'Lead, Project Management', 
  //   department: 'Project',  
  //   members: 6, 
  //   activeProjects: 4, 
  //   projectsOverdue: 2, 
  //   completionRate: '46%', 
  //   email: 'david.akindeles@redtechlimited.com', 
  //   phone: '0904567891', 
  //   state: 'Port-Harcourt', 
  //   country: 'Nigeria',
  //   onTimeDelivery: '80%',
  //   efficiencyRate: '82%',
  //   teamMembers: [
  //     { name: 'Vesna Okereke', role: 'Project Management Manager' },
  //     { name: 'Divine Oba', role: 'Content Writer' },
  //     { name: 'Efezino Nwa', role: 'SEO Specialist' },
  //     { name: 'Kennedy Ade', role: 'Social Media Coordinator' },
  //     { name: 'Quadri Bola', role: 'Brand Strategist' },
  //     { name: 'Funmi Lola', role: 'Campaign Analyst' }
  //   ],
  //   projects: [
  //     {
  //       id: 22,
  //       name: 'Social Media Campaign',
  //       description: 'Launching a targeted social media campaign to increase brand awareness and engagement.',
  //       people: ['David Akindele', 'Busola Alao', 'Chinedum Odii', 'Abigail Odutayo'],
  //       tasks: [
  //         { id: 1, task: 'Define campaign objectives', status: 'Completed', priority: 'High', deadline: '2026-09-03', type:'Project' },
  //         { id: 2, task: 'Create content calendar', status: 'Completed', priority: 'Mid', deadline: '2026-09-07', type:'Personal' },
  //         { id: 3, task: 'Design graphics', status: 'In Progress', priority: 'Mid', deadline: '2026-09-18', type:'Project' },
  //         { id: 4, task: 'Schedule posts', status: 'To-do', priority: 'Low', deadline: '2026-09-25', type:'Personal'},
  //         { id: 5, task: 'Monitor engagement', status: 'To-do', priority: 'Low', deadline: '2026-10-05', type:'Project' }
  //       ],
  //       progress: 50,
  //       startDate: '2026-09-01',
  //       deadline: '2026-10-10',
  //       priority: 'Mid'
  //     }
  //   ],
  //   image: '/Profile-3.svg',
  //   points: 100
  // },
  // { 
  //   id: 8, 
  //   name: 'Abigail Odutayo', 
  //   role: 'Lead, Customer Success', 
  //   department: 'Operations', 
  //   members: 3, 
  //   activeProjects: 1, 
  //   projectsOverdue: 0, 
  //   completionRate: '95%', 
  //   email: 'abigail.odutayos@redtechlimited.com', 
  //   phone: '0705432178', 
  //   state: 'Lagos', 
  //   country: 'Nigeria',
  //   onTimeDelivery: '98%',
  //   efficiencyRate: '93%',
  //   teamMembers: [
  //     { name: 'Peter Okoro', role: 'Operations Lead' },
  //     { name: 'Obianuju Eke', role: 'Logistics Coordinator' },
  //     { name: 'Tunde Lawal', role: 'Process Analyst' }
  //   ],
  //   projects: [
  //     {
  //       id: 1,
  //       name: 'Process Optimization',
  //       description: 'Streamlining internal processes to improve efficiency and reduce operational costs.',
  //       people: ['Abigail Odutayo', 'Busola Alao', 'David Akindele', 'Chinedum Odii'],
  //       tasks: [
  //         { id: 1, task: 'Audit current processes', status: 'Completed', priority: 'High', deadline: '2026-09-06', type:'Project' },
  //         { id: 2, task: 'Identify bottlenecks', status: 'Completed', priority: 'Mid', deadline: '2026-09-11', type:'Project' },
  //         { id: 3, task: 'Propose improvements', status: 'In Progress', priority: 'High', deadline: '2026-09-21', type:'Personal' },
  //         { id: 4, task: 'Implement changes', status: 'To-do', priority: 'Mid', deadline: '2026-09-30', type:'Personal' }
  //       ],
  //       progress: 80,
  //       startDate: '2026-09-01',
  //       deadline: '2026-10-05',
  //       priority: 'Mid'
  //     }
  //   ],
  //   image: '/Profile.svg',
  //   points: 100
  // },
// ];