import { Member, MockTask, ComponentTask } from '@/components/project/disbursement-solution/types';

// Mock leads data using the Member type
export const mockLeads: Member[] = [
  {
    name: 'Bukola Alawiye',
    role: 'Lead, Product Development',
    avatar: 'https://i.pravatar.cc/100?u=bukola',
    email: 'bukola@example.com',
  },
  {
    name: 'Chinedum Odii',
    role: 'Lead, IT Innovation',
    avatar: 'https://i.pravatar.cc/100?u=chinedu',
    email: 'chinedu@example.com',
  },
  {
    name: 'Odulu Amos',
    role: 'Lead, MCC',
    avatar: 'https://i.pravatar.cc/100?u=amos',
    email: 'amos@example.com',
  },
  {
    name: 'Ugo Umeseaka',
    role: 'Chief Operating Officer',
    avatar: 'https://i.pravatar.cc/100?u=ugo',
    email: 'ugo@example.com',
  },
  {
    name: 'Chinelo Okafor',
    role: 'Senior Product Manager',
    avatar: 'https://i.pravatar.cc/100?u=chinelo',
    email: 'chinelo@example.com',
  },
  {
    name: 'Emeka Nwosu',
    role: 'UX Designer',
    avatar: 'https://i.pravatar.cc/100?u=emeka',
    email: 'emeka@example.com',
  },
  {
    name: 'Sade E.',
    role: 'Lead Developer',
    avatar: 'https://i.pravatar.cc/100?u=sade',
    email: 'sade@example.com',
  },
];

// Helper function to convert MockTask to ComponentTask
export const mockTaskToComponentTask = (
  mockTask: MockTask,
  ownerName: string = 'Unknown',
  ownerAvatar?: string
): ComponentTask => {
  // Map the status
  let componentStatus: ComponentTask['status'] = 'To-do';
  if (mockTask.status === 'Completed') componentStatus = 'Completed';
  else if (mockTask.status === 'In Progress') componentStatus = 'In Progress';

  return {
    id: mockTask.id,
    title: mockTask.task, // Map 'task' to 'title'
    owner: ownerName,
    status: componentStatus,
    priority: mockTask.priority,
    deadline: mockTask.deadline,
    isRelativeDeadline: false,
  };
};

// Helper function to get members by email
export const getMembersByEmails = (emails: string[]): Member[] => {
  if (!emails || emails.length === 0) return [];
  
  return emails
    .map(email => mockLeads.find(lead => lead.email === email))
    .filter((member): member is Member => member !== undefined);
};

// Helper function to get a single member by email
export const getMemberByEmail = (email: string): Member | undefined => {
  return mockLeads.find(lead => lead.email === email);
};

// Helper function to check if a user exists
export const userExists = (email: string): boolean => {
  return mockLeads.some(lead => lead.email.toLowerCase() === email.toLowerCase());
};

