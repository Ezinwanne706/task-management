// 'use client';

// import { useParams } from 'next/navigation';

// // Import your specific Disbursement components
// import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
// import TasksSection from '@/components/project/disbursement-solution/TasksSection';
// import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
// import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
// import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';

// export default function ProjectDynamicPage() {
// 	const params = useParams();
// 	const slug = params.slug;

// 	// Check if the clicked card is the "disbursement-solution"
// 	if (slug === 'disbursement-solution') {
// 		return (
// 			<div className='min-h-screen bg-white flex flex-col lg:flex-row'>
// 				{/* LEFT COLUMN - Main Content Area */}
// 				<main className='flex-1 overflow-y-auto'>
// 					<div className='border-b border-gray-100'>
// 						<ProjectHeader />
// 					</div>

// 					<div className='bg-white-50/50'>
// 						<div className='p-4 sm:p-6 md:p-8'>
// 							<TasksSection />
// 						</div>
// 					</div>
// 				</main>

// 				{/* RIGHT COLUMN - Sidebar Panel */}
// 				<aside className='lg:w-[250px] xl:w-[250px] border-l border-gray-100 bg-white overflow-y-auto'>
// 					<div className='px-4 py-2 divide-y divide-gray-100'>
// 						<MembersSection />
// 						<div id='files-section'>
// 							<FilesSection />
// 						</div>
// 						<div id='comments-section'>
// 							<CommentsSection />
// 						</div>
// 					</div>
// 				</aside>
// 			</div>
// 		);
// 	}

// 	// Default view for OTHER projects (Redpay, etc.) so they don't 404
// 	return (
// 		<div className='p-20 text-center'>
// 			<h1 className='text-2xl font-bold'>Project: {slug}</h1>
// 			<p className='text-gray-500'>
// 				Generic view for other projects is under construction.
// 			</p>
// 		</div>
// 	);
// }


// 'use client';

// import { useParams } from 'next/navigation';
// import { useProjects } from '@/context/ProjectContext';
// import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
// import TasksSection from '@/components/project/disbursement-solution/TasksSection';
// import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
// import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
// import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
// import { notFound } from 'next/navigation';

// export default function ProjectDetailPage() {
//   const params = useParams();
//   const { getProjectBySlug } = useProjects();
  
//   const slug = params.slug as string;
//   const project = getProjectBySlug(slug);

//   if (!project) {
//     notFound();
//   }

//   return (
//     <div className="min-h-screen bg-white flex flex-col lg:flex-row">
//       {/* LEFT COLUMN - Main Content Area */}
//       <main className="flex-1 overflow-y-auto">
//         <div className="border-b border-gray-100">
//           <ProjectHeader project={project} />
//         </div>
        
//         <div className="bg-gray-50/50 min-h-full">
//           <div className="p-4 sm:p-6 md:p-8">
//             <TasksSection projectId={project.id} />
//           </div>
//         </div>
//       </main>

//       {/* RIGHT COLUMN - Sidebar Panel */}
//       <aside className="lg:w-[250px] xl:w-[250px] border-l border-gray-100 bg-white overflow-y-auto">
//         <div className="px-4 py-2 divide-y divide-gray-100">
//           <MembersSection teamLeads={project.teamLeads} />
//           <div id="files-section">
//             <FilesSection />
//           </div>
//           <div id="comments-section">
//             <CommentsSection />
//           </div>
//         </div>
//       </aside>
//     </div>
//   );
// }

'use client';

import { useParams } from 'next/navigation';
import { useProjects } from '@/context/ProjectContext';
import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
import TasksSection from '@/components/project/disbursement-solution/TasksSection';
import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
import { notFound } from 'next/navigation';

export default function ProjectDetailPage() {
  const params = useParams();
  const { getProjectBySlug } = useProjects();
  
  const slug = params.slug as string;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* LEFT COLUMN - Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-gray-100">
          <ProjectHeader project={project} />
        </div>
        
        <div className="bg-gray-50/50 min-h-full">
          <div className="p-4 sm:p-6 md:p-8">
            <TasksSection projectId={project.id} />
          </div>
        </div>
      </main>

      {/* RIGHT COLUMN - Sidebar Panel */}
      <aside className="lg:w-[250px] xl:w-[250px] border-l border-gray-100 bg-white overflow-y-auto">
        <div className="px-4 py-2 divide-y divide-gray-100">
          {/* Pass team leads to MembersSection */}
          <MembersSection teamLeads={project.teamLeads} />
          
          <div id="files-section">
            <FilesSection />
          </div>
          
          <div id="comments-section">
            <CommentsSection />
          </div>
        </div>
      </aside>
    </div>
  );
}