'use client';

import { useState, useEffect, Suspense } from 'react';  
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import StatsCards from './stats-cards/StatsCards';
import TasksSection from './tasks-section/TasksSection';
import Scoreboard from './scoreboard/Scoreboard';
import CreateTaskModal from './create-task/CreateTaskModal';

interface DashboardProps {
    variant?: 'empty' | 'populated';
    onPopulate?: () => void;
}

interface Task {
    id: string;
    title: string;
    description: string;
    priority: string;
    dueDate: string;
    status: string;
    completed: boolean;
}

function DashboardContent({
    variant = 'empty',
    onPopulate = () => {},
}: DashboardProps) {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showSuccessBanner, setShowSuccessBanner] = useState(false);
    const searchParams = useSearchParams(); 

    useEffect(() => {
        if (searchParams.get('showForm') === 'true') {
            setIsModalOpen(true);
        }
    }, [searchParams]);

    const handleCreateTask = (taskData: any) => {
        if (
            !taskData.title ||
            taskData.title.trim() === '' ||
            !taskData.dueDate ||
            !taskData.description ||
            taskData.description.trim() === ''
        ) {
            console.error('Task creation failed: All fields are required');
            return;
        }
        console.log('Validation passed, creating task...');
        const newTask: Task = {
            id: Date.now().toString(), 
            ...taskData,
        };

        const existingTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const updatedTasks = [...existingTasks, newTask];

        localStorage.setItem('tasks', JSON.stringify(updatedTasks));

        console.log('New task created and saved:', newTask);

        onPopulate();
        console.log('New task created:', taskData);
        setShowSuccessBanner(true);
        onPopulate();
        console.log('Attempting to navigate to /my-tasks');
    };

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    useEffect(() => {
        if (showSuccessBanner) {
            const timer = setTimeout(() => setShowSuccessBanner(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [showSuccessBanner]);

    const welcomeContent = {
        empty: {
            greeting: 'Hello, Chinedum!',
            message: 'Welcome to ProTrack',
            icon: '/Smiling.svg',
            iconAlt: 'Welcome Illustration',
        },
        populated: {
            greeting: 'Welcome Back, Chinedum!',
            message: 'Ready to crush your goals today?',
        },
    };

    const currentContent = welcomeContent[variant];

    return (
        <div className='min-h-screen bg-gray-50 p-4 md:p-6'>
           
            {showSuccessBanner && (
                <div className='mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3'>
                    <svg
                        className='w-5 h-5 text-green-600'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                    >
                        <path
                            fillRule='evenodd'
                            d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                            clipRule='evenodd'
                        />
                    </svg>
                    <span className='text-green-800 font-medium'>
                        Task created successfully!
                    </span>
                    <button
                        onClick={() => setShowSuccessBanner(false)}
                        className='ml-auto text-green-600 hover:text-green-800'
                    >
                        <svg
                            className='w-4 h-4'
                            fill='currentColor'
                            viewBox='0 0 20 20'
                        >
                            <path
                                fillRule='evenodd'
                                d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
                                clipRule='evenodd'
                            />
                        </svg>
                    </button>
                </div>
            )}

            {/* Render the modal here */}
            <CreateTaskModal
                isOpen={isModalOpen}
                onCloseAction={() => setIsModalOpen(false)}
                onCreateTaskAction={(taskData) => {
                    handleCreateTask(taskData);
                    setIsModalOpen(false); 
                }}
            />

            <div className='grid grid-cols-1 lg:grid-cols-3 gap-2'>
                <div className='lg:col-span-2 space-y-6 mr-0 lg:mr-6'>
                    <div
                        className='
            			rounded-xl shadow-sm p-6
            			bg-gradient-to-r from-indigo-50 via-blue-50 to-white
          				'
                    >
                        <div className='mb-6'>
                            <h1 className='font-dm-sans font-semibold text-2xl text-gray-900'>
                                {currentContent.greeting}
                            </h1>

                            <div className='flex items-center gap-2 mt-1'>
                                <p className='font-dm-sans font-medium text-base text-gray-600'>
                                    {currentContent.message}
                                </p>
                            </div>
                        </div>
                        <div>
                            <StatsCards variant={variant} />
                        </div>
                    </div>

                    {/* Tasks Section */}
                    <div className='rounded-xl bg-white shadow-sm p-4 md:p-6'>
                        <TasksSection
                            variant={variant}
                            onCreateTask={handleOpenModal} 
                        />
                    </div>
                </div>

                {/* RIGHT SIDE (Scoreboard) */}
                <div className='rounded-xl bg-white shadow-sm p-6'>
                    <Scoreboard variant={variant} />
                </div>
            </div>
        </div>
    );
}

export default function Dashboard(props: DashboardProps) {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gray-50 p-4 md:p-6 flex items-center justify-center">Loading dashboard...</div>}>
            <DashboardContent {...props} />
        </Suspense>
    );
}