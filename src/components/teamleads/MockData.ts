export interface Task {
  id: number;
  task: string;
  status: 'to-do' | 'in-progress' | 'completed';
  priority: 'low' | 'mid' | 'high';
  deadline: string;
  type: 'personal' | 'project';  
}

export interface Project {
  id: number;
  name: string;
  people: string[];
  tasks: Task[];
  progress: number;
  startDate: string;
  deadline: string;
}

export interface Lead {
  id: number;
  name: string;
  role: string;
  members: number;
  activeProjects: number;
  projectsOverdue: number;
  completionRate: string;
  email: string;
  phone: string;
  state: string;
  country: string;
  teamMembers: { name: string; role: string }[];
  onTimeDelivery: string;
  efficiencyRate: string;
  projects: Project[];
  image: string;
}

export const mockLeads: Lead[] = [
  { 
    id: 1, 
    name: 'Chinedum Odii', 
    role: 'Lead, IT Innovation', 
    members: 5, 
    activeProjects: 3, 
    projectsOverdue: 1, 
    completionRate: '85%', 
    email: 'chinedum.odii@redtechlimited.com', 
    phone: '08094527345', 
    state: 'Lagos', 
    country: 'Nigeria',
    onTimeDelivery: '90%',
    efficiencyRate: '88%',
    teamMembers: [
      { name: 'Peter Cheche', role: 'Senior Developer' },
      { name: 'Onyekachi Nwogobia', role: 'Frontend Developer' },
      { name: 'Chigozim Mogbolu', role: 'Backend Developer' },
      { name: 'Emmanuel Sam', role: 'UI/UX Designer' },
      { name: 'Fatima Bala', role: 'QA Tester' }
    ],
    projects: [
      {
        id: 1,
        name: 'E-commerce Platform',
        people: ['Chinedum Odii', 'Peter Cheche', 'Onyekachi Nwogobia', 'Chigozim Mogbolu'],
        tasks: [
          { id: 1, task: 'Set up project repository', status: 'completed', priority: 'high', deadline: '2023-09-05', type: 'project' },
          { id: 2, task: 'Design database schema', status: 'completed', priority: 'high', deadline: '2023-09-10', type: 'project' },
          { id: 3, task: 'Implement user authentication', status: 'in-progress', priority: 'mid', deadline: '2023-09-20', type: 'project' },
          { id: 4, task: 'Create product listing page', status: 'to-do', priority: 'mid', deadline: '2023-09-25', type: 'project' },
          { id: 5, task: 'Integrate payment gateway', status: 'to-do', priority: 'low', deadline: '2023-10-01', type: 'project' },
          { id: 6, task: 'Review personal code standards', status: 'to-do', priority: 'low', deadline: '2023-09-15', type: 'personal' }  // Example personal task
        ],
        progress: 70,
        startDate: '2026-09-01',
        deadline: '2026-10-15'
      }
    ],
    image: '/Profile-3.svg'
  },
  { 
    id: 2, 
    name: 'Busola Alao', 
    role: 'Lead, Human Resources', 
    members: 4, 
    activeProjects: 2, 
    projectsOverdue: 0, 
    completionRate: '68%', 
    email: 'busola.alao@redtechlimited.com', 
    phone: '08012345678', 
    state: 'Lagos', 
    country: 'Nigeria',
    onTimeDelivery: '95%',
    efficiencyRate: '90%',
    teamMembers: [
      { name: 'Oluwatofunmi Bimpe', role: 'Admin' },
      { name: 'Henry Ekett', role: 'Assistnat Admin' },
      { name: 'Oluchi Badamosi', role: 'Liason' },
      { name: 'Tunde Bidemi', role: 'Intern' }
    ],
    projects: [
      {
        id: 1,
        name: 'Brand Redesign',
        people: ['Busola Alao', 'Oluwatofunmi Bimpe', 'Henry Ekett'],
        tasks: [
          { id: 1, task: 'Research brand guidelines', status: 'completed', priority: 'high', deadline: '2026-09-08', type:'personal' },
          { id: 2, task: 'Create mood boards', status: 'completed', priority: 'mid', deadline: '2026-09-12',type:'project' },
          { id: 3, task: 'Design logo variations', status: 'in-progress', priority: 'high', deadline: '2026-09-22', type:'personal' },
          { id: 4, task: 'Prepare presentation', status: 'to-do', priority: 'low', deadline: '2026-09-28',type:'project' }
        ],
        progress: 65,
        startDate: '2026-09-01',
        deadline: '2026-10-01'
      }
    ],
    image: '/Profile.svg'
  },
  { 
    id: 3, 
    name: 'David Akindele', 
    role: 'Lead, Project Management', 
    members: 6, 
    activeProjects: 4, 
    projectsOverdue: 2, 
    completionRate: '46%', 
    email: 'david.akindele@redtechlimited.com', 
    phone: '09045678910', 
    state: 'Port-Harcourt', 
    country: 'Nigeria',
    onTimeDelivery: '80%',
    efficiencyRate: '82%',
    teamMembers: [
      { name: 'Vesna Okereke', role: 'Project Management Manager' },
      { name: 'Divine Oba', role: 'Content Writer' },
      { name: 'Efezino Nwa', role: 'SEO Specialist' },
      { name: 'Kennedy Ade', role: 'Social Media Coordinator' },
      { name: 'Quadri Bola', role: 'Brand Strategist' },
      { name: 'Funmi Lola', role: 'Campaign Analyst' }
    ],
    projects: [
      {
        id: 1,
        name: 'Social Media Campaign',
        people: ['David Akindele', 'Vesna Okereke', 'Divine Oba', 'Kennedy Ade'],
        tasks: [
          { id: 1, task: 'Define campaign objectives', status: 'completed', priority: 'high', deadline: '2026-09-03',type:'project' },
          { id: 2, task: 'Create content calendar', status: 'completed', priority: 'mid', deadline: '2026-09-07', type:'personal' },
          { id: 3, task: 'Design graphics', status: 'in-progress', priority: 'mid', deadline: '2026-09-18',type:'project' },
          { id: 4, task: 'Schedule posts', status: 'to-do', priority: 'low', deadline: '2026-09-25' , type:'personal'},
          { id: 5, task: 'Monitor engagement', status: 'to-do', priority: 'low', deadline: '2026-10-05',type:'project' }
        ],
        progress: 50,
        startDate: '2026-09-01',
        deadline: '2026-10-10'
      }
    ],
    image: '/Profile-3.svg'
  },
  { 
    id: 4, 
    name: 'Abigail Odutayo', 
    role: 'Lead, Customer Success', 
    members: 3, 
    activeProjects: 1, 
    projectsOverdue: 0, 
    completionRate: '95%', 
    email: 'abigail.odutayo@redtechlimited.com', 
    phone: '07054321789', 
    state: 'Lagos', 
    country: 'Nigeria',
    onTimeDelivery: '98%',
    efficiencyRate: '93%',
    teamMembers: [
      { name: 'Peter Okoro', role: 'Operations Lead' },
      { name: 'Obianuju Eke', role: 'Logistics Coordinator' },
      { name: 'Tunde Lawal', role: 'Process Analyst' }
    ],
    projects: [
      {
        id: 1,
        name: 'Process Optimization',
        people: ['Abigail Odutayo', 'Peter Okoro', 'Tunde Lawal'],
        tasks: [
          { id: 1, task: 'Audit current processes', status: 'completed', priority: 'high', deadline: '2026-09-06',type:'project' },
          { id: 2, task: 'Identify bottlenecks', status: 'completed', priority: 'mid', deadline: '2026-09-11',type:'project'  },
          { id: 3, task: 'Propose improvements', status: 'in-progress', priority: 'high', deadline: '2026-09-21', type:'personal' },
          { id: 4, task: 'Implement changes', status: 'to-do', priority: 'mid', deadline: '2026-09-30', type:'personal' }
        ],
        progress: 80,
        startDate: '2026-09-01',
        deadline: '2026-10-05'
      }
    ],
    image: '/Profile.svg'
  },
];