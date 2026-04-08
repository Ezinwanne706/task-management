'use client';

import { ChevronDown, ListFilter, Users } from 'lucide-react';
import ProjectCard from './projectCard';
import Link from 'next/link';
import Image from 'next/image';
import { useProjects } from '@/context/ProjectContext';
import { useRouter } from 'next/navigation';
import { useNextStep } from 'nextstepjs';
import { useEffect } from 'react';

interface ProjectDashboardProps {
  activeTab: 'all' | 'my';
  setActiveTab: (tab: 'all' | 'my') => void;
}

export default function ProjectDashboard({ activeTab, setActiveTab }: ProjectDashboardProps) {
  const { projects } = useProjects();
  const router = useRouter();
  const { currentStep, currentTour } = useNextStep();

  // Get current user email 
  const currentUserEmail = 'chinedum.odii@redtechlimited.com';

  // Filter projects safely
  const filteredProjects = activeTab === 'all' 
    ? projects 
    : projects.filter(project => project.teamLeads?.includes(currentUserEmail));

  // Map projects to the format expected by ProjectCard
  const mappedProjects = filteredProjects.map(project => {
    // Formatting date to DD/MM/YYYY
    const displayDate = project.deadline 
      ? new Date(project.deadline).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
      : 'No Deadline';

    return {
      // FIX: Use 'title' with fallback to 'projectName' for legacy data
      title: project.title || (project as any).projectName || "Untitled Project",
      id: project.id, 
      // Keep priority exactly as it comes from the backend (no capitalization)
      priority: project.priority || 'low',
      progress: project.progress ?? 0,
      tasks: `${project.tasks?.completed ?? 0}/${project.tasks?.total ?? 0}`,
      notifications: project.tasks?.dueSoon ?? 0,
      dueDate: displayDate,
      slug: project.slug || 'no-slug'
    };
  });

  useEffect(() => {
    if (currentTour === 'projectTour' && currentStep === 3 && projects.length > 0) {
      const firstProjectSlug = projects[0].slug;
      if (firstProjectSlug) {
        router.push(`/dashboard/projects/${firstProjectSlug}`);
      }
    }
  }, [currentStep, currentTour, projects, router]);

  return (
    <div className='min-h-screen bg-[#F9FAFB] p-5'>
      {/* HEADER */}
      <div className='mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6'>
        <div id='projects'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 bg-blue-600 rounded-lg'>
              <Users size={20} className='text-white' />
            </div>
            <h1 className='text-2xl font-black text-gray-900'>Projects</h1>
          </div>
          <p className='text-sm font-medium text-gray-500'>
            You're viewing projects across all departments
          </p>
        </div>

        <div className='flex gap-3'>
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
            <ListFilter size={18} className='text-gray-400' /> Status{' '}
            <ChevronDown size={16} />
          </button>
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
            <ListFilter size={18} className='text-gray-400' /> Role{' '}
            <ChevronDown size={16} />
          </button>
          <div id='create-project'>
            <Link href='/dashboard/project/create-project'>
              <button className='flex w-full items-center justify-center gap-2 rounded-lg bg-black px-3 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 sm:w-auto sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'>
                + Create Project
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className='mb-6 flex items-center gap-6 border-b border-gray-200'>
        <div id='all-projects'>
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 text-sm font-semibold transition-all relative ${
              activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            All Projects ({projects.length})
            {activeTab === 'all' && (
              <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />
            )}
          </button>
        </div>
        <div id='my-projects'>
          <button
            onClick={() => setActiveTab('my')}
            className={`pb-3 text-sm font-semibold transition-all relative ${
              activeTab === 'my' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Projects ({projects.filter(p => p.teamLeads?.includes(currentUserEmail)).length})
            {activeTab === 'my' && (
              <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />
            )}
          </button>
        </div>
      </div>

      {/* GRID SECTION */}
      {mappedProjects.length > 0 ? (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
          {mappedProjects.map((project, idx) => (
            <ProjectCard key={`${project.slug}-${idx}`} {...project} 
            priority={
        (project.priority.charAt(0).toUpperCase() + project.priority.slice(1)) as "High" | "Mid" | "Low"
      }/>
          ))}
        </div>
      ) : (
        <div className='mt-16 flex flex-col items-center justify-center text-center'>
          <div className='relative mb-6 h-[120px] w-[150px]'>
            <Image
              src='/Emptyproject.svg'
              alt='No projects'
              fill
              className='object-contain opacity-90'
            />
          </div>
          <h2 className='text-base font-semibold text-gray-900'>
            {activeTab === 'all' ? 'No projects found' : 'You have no projects yet'}
          </h2>
          <p className='mt-2 text-sm text-gray-500'>
            {activeTab === 'all' 
              ? 'Create your first project to get started'
              : 'Projects you create or are added to will appear here'}
          </p>
          
          <Link href='/dashboard/project/create-project' className='mt-6'>
            <button className='flex items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-gray-800'>
              + Create Your First Project
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
// 'use client';

// import { ChevronDown, ListFilter, Users } from 'lucide-react';
// import ProjectCard from './projectCard';
// import Link from 'next/link';
// import Image from 'next/image';
// import { useProjects } from '@/context/ProjectContext';
// import { useRouter } from 'next/navigation';
// import { useNextStep } from 'nextstepjs';
// import { useEffect } from 'react';

// interface ProjectDashboardProps {
//   activeTab: 'all' | 'my';
//   setActiveTab: (tab: 'all' | 'my') => void;
// }

// export default function ProjectDashboard({ activeTab, setActiveTab }: ProjectDashboardProps) {
//   const { projects } = useProjects();
//   const router = useRouter();
//   const { currentStep, currentTour} = useNextStep();
  

//   // Get current user email (you can replace this with actual logged-in user)
//   const currentUserEmail = 'chinedum.odii@redtechlimited.com';

//   // Filter projects based on active tab
//   const filteredProjects = activeTab === 'all' 
//     ? projects 
//     : projects.filter(project => project.teamLeads.includes(currentUserEmail));

//   // Map projects to the format expected by ProjectCard
//   const mappedProjects = filteredProjects.map(project => ({
//     title: project.projectName,
//     priority: project.priority.charAt(0).toUpperCase() + project.priority.slice(1) as 'High' | 'Mid' | 'Low',
//     progress: project.progress,
//     tasks: `${project.tasks.completed}/${project.tasks.total}`,
//     notifications: project.tasks.dueSoon,
//     dueDate: new Date(project.deadline).toLocaleDateString('en-GB', {
//       day: '2-digit',
//       month: '2-digit',
//       year: 'numeric'
//     }).replace(/\//g, '/'),
//     slug: project.slug
//   }));

//   useEffect(() => {
//     // If we are on the step that should lead to a project (e.g., Step 3)
//     if (currentTour === 'projectTour' && currentStep === 3 && projects.length > 0) {
//       const firstProjectSlug = projects[0].slug;
      
//       // Navigate programmatically
//       router.push(`/dashboard/projects/${firstProjectSlug}`);
//     }
//   }, [currentStep, currentTour, projects, router]);

//   return (
//     <div className='min-h-screen bg-[#F9FAFB] p-5'>
//       {/* HEADER */}
//       <div className='mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6'>
//         <div id='projects'>
//           <div className='flex items-center gap-3 mb-2'>
//             <div className='p-2 bg-blue-600 rounded-lg'>
//               <Users size={20} className='text-white' />
//             </div>
//             <h1 className='text-2xl font-black text-gray-900'>Projects</h1>
//           </div>
//           <p className='text-sm font-medium text-gray-500'>
//             You're viewing projects across all departments
//           </p>
//         </div>

//         <div className='flex gap-3'>
//           <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
//             <ListFilter size={18} className='text-gray-400' /> Status{' '}
//             <ChevronDown size={16} />
//           </button>
//           <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
//             <ListFilter size={18} className='text-gray-400' /> Role{' '}
//             <ChevronDown size={16} />
//           </button>
//           <div id ='create-project'>
//           <Link href='/dashboard/project/create-project'>
//             <button className='flex w-full items-center justify-center gap-2 rounded-lg bg-black px-3 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 sm:w-auto sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'>
//               + Create Project
//             </button>
//           </Link></div>
//         </div>
//       </div>

//       {/* Tabs - All Projects / My Projects */}
//       <div className='mb-6 flex items-center gap-6 border-b border-gray-200'>
//         <div id='all-projects'>
//         <button
//           onClick={() => setActiveTab('all')}
//           className={`pb-3 text-sm font-semibold transition-all relative ${
//             activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
//           }`}
//         >
//           All Projects ({projects.length})
//           {activeTab === 'all' && (
//             <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />
//           )}
//         </button></div>
//         <div id='my-projects'>
//         <button
//           onClick={() => setActiveTab('my')}
//           className={`pb-3 text-sm font-semibold transition-all relative ${
//             activeTab === 'my' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
//           }`}
//         >
//           My Projects ({projects.filter(p => p.teamLeads.includes(currentUserEmail)).length})
//           {activeTab === 'my' && (
//             <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />
//           )}
//         </button></div>
//       </div>

//       {/* GRID */}
//       {mappedProjects.length > 0 ? (
//         <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
//           {mappedProjects.map((project, idx) => (
//             <ProjectCard key={`${project.slug}-${idx}`} {...project} />
//           ))}
//         </div>
//       ) : (
//         // Empty state when no projects match the filter
//         <div className='mt-16 flex flex-col items-center justify-center text-center'>
//           <div className='relative mb-6 h-[120px] w-[150px]'>
//             <Image
//               src='/Emptyproject.svg'
//               alt='No projects'
//               fill
//               className='object-contain opacity-90'
//             />
//           </div>
//           <h2 className='text-base font-semibold text-gray-900'>
//             {activeTab === 'all' ? 'No projects found' : 'You have no projects yet'}
//           </h2>
//           <p className='mt-2 text-sm text-gray-500'>
//             {activeTab === 'all' 
//               ? 'Create your first project to get started'
//               : 'Projects you create or are added to will appear here'}
//           </p>
          
//           {activeTab === 'my' && (
            
//             <Link href='/dashboard/project/create-project' className='mt-6'>
//               <button className='flex items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-gray-800'>
//                 + Create Your First Project
//               </button>
//             </Link>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }