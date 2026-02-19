'use client';

import { useState, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Bell,
  MoreHorizontal,
  CheckCircle2,
  Calendar,
  AlertCircle,
  User2,
  Flag,
} from 'lucide-react';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import { Project } from '@/context/ProjectContext';

interface ProjectHeaderProps {
  project: Project;
}

export default function ProjectHeader({ project }: ProjectHeaderProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(project.progress);
    }, 100);
    return () => clearTimeout(timer);
  }, [project.progress]);

  const scrollToComments = () => {
    const commentsSection = document.getElementById('comments-section');
    if (commentsSection) {
      commentsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-50 text-red-600 border-red-100';
      case 'mid': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'low': return 'bg-green-50 text-green-600 border-green-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return 'bg-green-500';
    if (progress >= 30) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const formattedDeadline = project.deadline ? new Date(project.deadline).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }) : 'No deadline';

  const projectInitial = project.projectName ? project.projectName.charAt(0).toUpperCase() : 'P';

  // Safely access createdBy with fallbacks
  const createdByName = project.createdBy?.name || 'Unknown User';
  const createdByAvatar = project.createdBy?.avatar || '/Profile.svg';

  return (
    <header className='p-6 sm:p-8 bg-white transition-all duration-300'>
      {/* Top Bar */}
      <div className='flex justify-between items-center'>
        <div className='flex items-center gap-4'>
          <div className='bg-blue-600 p-2 rounded-xl text-white font-bold text-xl w-12 h-12 flex items-center justify-center shadow-sm'>
            {projectInitial}
          </div>

          <HydrationSafeButton
            onClick={() => setIsOpen(!isOpen)}
            className='flex items-center gap-2 group'
          >
            <h1 className='text-2xl md:text-3xl font-bold text-gray-900'>
              {project.projectName || 'Untitled Project'}
            </h1>
            {isOpen ? (
              <ChevronUp className='text-gray-400' size={24} />
            ) : (
              <ChevronDown className='text-gray-400' size={24} />
            )}
          </HydrationSafeButton>
        </div>

        <div className='flex items-center gap-3'>
          <HydrationSafeButton
            onClick={scrollToComments}
            className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors'
            aria-label='Scroll to comments'
          >
            <MessageSquare size={22} />
          </HydrationSafeButton>

          <div className='relative'>
            <HydrationSafeButton
              className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors relative'
              aria-label='Notifications'
            >
              <Bell size={22} />
              <span className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold'>
                {project.tasks?.dueSoon || 0}
              </span>
            </HydrationSafeButton>
          </div>

          <HydrationSafeButton
            className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors'
            aria-label='More options'
          >
            <MoreHorizontal size={22} />
          </HydrationSafeButton>
        </div>
      </div>

      {/* Collapsible Content */}
      <div
        className={`transition-all duration-500 ease-in-out overflow-hidden ${
          isOpen ? 'max-h-[1000px] mt-10 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        {/* Details Row */}
        <div className='mb-10'>
          <p className='text-[11px] font-bold text-gray-400 tracking-widest mb-6 uppercase'>
            Details
          </p>
          <div className='flex flex-wrap gap-8 md:gap-16'>
            {/* Status */}
            <div className='flex items-center gap-4'>
              <div className='w-12 h-12 flex items-center justify-center bg-yellow-50/50 rounded-xl text-yellow-500'>
                <CheckCircle2 size={24} />
              </div>
              <div className='flex flex-col gap-1'>
                <p className='text-xs text-gray-400 font-medium'>Status</p>
                <span className='w-fit text-[11px] px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-bold'>
                  {project.status || 'In Progress'}
                </span>
              </div>
            </div>

            {/* Deadline */}
            <div className='flex items-center gap-4'>
              <div className='w-12 h-12 flex items-center justify-center bg-purple-50/50 rounded-xl text-purple-500'>
                <Calendar size={24} />
              </div>
              <div>
                <p className='text-xs text-gray-400 font-medium'>Deadline</p>
                <p className='text-sm font-bold text-gray-700'>{formattedDeadline}</p>
              </div>
            </div>

            {/* Priority */}
            <div className='flex items-center gap-4'>
              <div className='w-12 h-12 flex items-center justify-center bg-cyan-50/50 rounded-xl text-cyan-500'>
                <AlertCircle size={24} />
              </div>
              <div>
                <p className='text-xs text-gray-400 font-medium'>Priority</p>
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-[11px] font-bold ${getPriorityColor(project.priority)}`}
                >
                  <Flag size={12} fill='currentColor' />
                  {project.priority ? project.priority.charAt(0).toUpperCase() + project.priority.slice(1) : 'Low'}
                </div>
              </div>
            </div>

            {/* Created By */}
            <div className='flex items-center gap-4'>
              <div className='w-12 h-12 flex items-center justify-center bg-pink-50/50 rounded-xl text-pink-500'>
                <User2 size={24} />
              </div>
              <div>
                <p className='text-xs text-gray-400 font-medium'>Created By</p>
                <div className='flex items-center gap-2'>
                  <div className='w-6 h-6 rounded-full overflow-hidden bg-gray-100'>
                    {!imageError ? (
                      <img
                        src={createdByAvatar}
                        alt={createdByName}
                        className='w-full h-full object-cover'
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <div className='w-full h-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold'>
                        {createdByName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <p className='text-sm font-bold text-gray-700'>
                    {createdByName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className='mb-12'>
          <p className='text-[11px] font-bold text-gray-400 tracking-widest mb-3 uppercase'>
            Description
          </p>
          <p className='text-base text-gray-600 max-w-5xl leading-relaxed'>
            {project.description || 'No description provided.'}
          </p>
        </div>

        {/* Progress Section */}
        <div>
          <div className='flex justify-between items-center mb-4'>
            <h2 className='text-[11px] font-bold text-gray-400 tracking-widest uppercase'>
              Progress{' '}
              <span className='text-red-500 font-bold'>
                ({project.tasks?.completed || 0}/{project.tasks?.total || 0})
              </span>
            </h2>
            <span className='text-sm font-black text-red-500'>
              {project.progress || 0}%
            </span>
          </div>

          <div className='progress-bar-container w-full h-3 bg-gray-100 rounded-full mb-10'>
            <div
              className={`progress-bar-fill h-full rounded-full ${getProgressColor(project.progress || 0)}`}
              style={{
                width: `${animatedProgress}%`,
                transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </div>

          {/* Stat Cards */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            <div className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'>
              <div className='flex items-center gap-4'>
                <div className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'>
                  <CheckCircle2 size={25} />
                </div>
                <span className='text-sm font-bold text-gray-600'>
                  Completed Tasks
                </span>
              </div>
              <span className='text-3xl font-black text-gray-900'>
                {(project.tasks?.completed || 0).toString().padStart(2, '0')}
              </span>
            </div>

            <div className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'>
              <div className='flex items-center gap-4'>
                <div className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'>
                  <CheckCircle2 size={25} />
                </div>
                <span className='text-sm font-bold text-gray-600'>
                  Ongoing Tasks
                </span>
              </div>
              <span className='text-3xl font-black text-gray-900'>
                {(project.tasks?.ongoing || 0).toString().padStart(2, '0')}
              </span>
            </div>

            <div className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'>
              <div className='flex items-center gap-4'>
                <div className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'>
                  <CheckCircle2 size={25} />
                </div>
                <span className='text-sm font-bold text-gray-600'>
                  Due Soon
                </span>
              </div>
              <span className='text-3xl font-black text-gray-900'>
                {(project.tasks?.dueSoon || 0).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}