// components/tasks/TasksSection.tsx
'use client';

import { useState } from 'react';
import { 
  ListTodo, 
  ChevronDown, 
  Plus, 
  MoreVertical, 
  Flag, 
  Clock,
  MessageSquare,
  FileText
} from 'lucide-react';
// import NewTaskModal, { TaskFormData } from './NewTaskModal';
// import NewTaskModal, { TaskFormData } from '@/components/tasks/NewTaskModal';
import { useToast } from '@/components/ui/toast';
import NewTaskModal from '../project/NewTaskModal';
interface Task {
  id: number;
  title: string;
  owner?: { name: string; avatar: string };
  status: 'To-do' | 'Completed' | 'Overdue' | 'In Progress';
  priority: 'High' | 'Mid' | 'Low';
  deadline: string;
  isRelativeDeadline?: boolean;
}

export default function TasksSection() {
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { showToast } = useToast();

  // Sample data
  const allTasks: Task[] = [
    { id: 1, title: 'Review design feedback from ma...', owner: { name: 'Chined..', avatar: 'https://i.pravatar.cc/100?u=1' }, status: 'To-do', priority: 'High', deadline: '10/08/2024' },
    { id: 2, title: 'Update weekly report for Q4 t...', owner: { name: 'Bukola..', avatar: 'https://i.pravatar.cc/100?u=2' }, status: 'To-do', priority: 'Mid', deadline: '10/08/2024' },
    { id: 3, title: 'Approve final copy for product lan...', owner: { name: 'Odulu A...', avatar: 'https://i.pravatar.cc/100?u=3' }, status: 'Completed', priority: 'Mid', deadline: '10/08/2024' },
    { id: 4, title: 'Schedule sync-up meeting with Fi...', owner: { name: 'Chined..', avatar: 'https://i.pravatar.cc/100?u=1' }, status: 'Completed', priority: 'Low', deadline: '10/08/2024' },
    { id: 5, title: 'Review design feedback from ma...', owner: { name: 'Chined..', avatar: 'https://i.pravatar.cc/100?u=1' }, status: 'To-do', priority: 'High', deadline: '10/08/2024' },
    { id: 6, title: 'Update weekly report for Q4 t...', owner: { name: 'Bukola..', avatar: 'https://i.pravatar.cc/100?u=2' }, status: 'To-do', priority: 'Mid', deadline: '10/08/2024' },
    { id: 7, title: 'Approve final copy for product lan...', owner: { name: 'Odulu A...', avatar: 'https://i.pravatar.cc/100?u=3' }, status: 'Overdue', priority: 'Mid', deadline: '10/08/2024' },
    { id: 8, title: 'Schedule sync-up meeting with Fi...', owner: { name: 'Odulu A...', avatar: 'https://i.pravatar.cc/100?u=3' }, status: 'Completed', priority: 'Low', deadline: '10/08/2024' },
  ];

  const myTasks: Task[] = [
    { id: 1, title: 'Review design feedback from manage...', status: 'In Progress', priority: 'High', deadline: 'Today', isRelativeDeadline: true },
    { id: 2, title: 'Update weekly report for Q4 targets', status: 'In Progress', priority: 'Mid', deadline: 'Tomorrow', isRelativeDeadline: true },
    { id: 3, title: 'Approve final copy for product landing...', status: 'To-do', priority: 'Low', deadline: '10/08/2024' },
    { id: 4, title: 'Schedule sync-up meeting with Finan...', status: 'Completed', priority: 'Mid', deadline: '10/08/2024' },
  ];

  const handleCreateTask = (taskData: FormData) => {
    // Here you would typically make an API call
    console.log('Creating task:', taskData);
    
    // Close modal
    setIsModalOpen(false);
    
    // Show success toast
    showToast('Task created successfully!', 'success');
  };

  const getStatusStyle = (status: Task['status']) => {
    switch (status) {
      case 'Completed': return 'bg-green-50 text-green-600 border-green-100';
      case 'Overdue': return 'bg-red-50 text-red-600 border-red-100';
      case 'In Progress': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-gray-50 text-gray-500 border-gray-200';
    }
  };

  const getPriorityStyle = (priority: Task['priority']) => {
    switch (priority) {
      case 'High': return 'text-red-500 bg-red-50 border-red-100';
      case 'Mid': return 'text-orange-500 bg-orange-50 border-orange-100';
      case 'Low': return 'text-green-500 bg-green-50 border-green-100';
    }
  };

  const scrollToComments = () => {
    const commentsSection = document.getElementById('comments-section');
    if (commentsSection) {
      commentsSection.scrollIntoView({ behavior: 'smooth' });
      // Add a highlight effect
      commentsSection.classList.add('bg-blue-50', 'transition-colors');
      setTimeout(() => {
        commentsSection.classList.remove('bg-blue-50');
      }, 1500);
    }
  };

  const scrollToFiles = () => {
    const filesSection = document.getElementById('files-section');
    if (filesSection) {
      filesSection.scrollIntoView({ behavior: 'smooth' });
      // Add a highlight effect
      filesSection.classList.add('bg-blue-50', 'transition-colors');
      setTimeout(() => {
        filesSection.classList.remove('bg-blue-50');
      }, 1500);
    }
  };

  return (
    <>
      <section>
        {/* Header Section */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <ListTodo size={15} />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">All Tasks</h2>
          </div>
          <div className="flex items-center gap-3">
            {/* Navigation Buttons */}
            <div className="flex items-center gap-2 mr-2">
              <button 
                onClick={scrollToComments}
                className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
                title="Go to Comments"
              >
                <MessageSquare size={16} />
                <span className="hidden sm:inline">Comments</span>
              </button>
              <button 
                onClick={scrollToFiles}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                title="Go to Files"
              >
                <FileText size={16} />
                <span className="hidden sm:inline">Files</span>
              </button>
            </div>
            
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600">
              <span className="flex items-center gap-2">Filter <ChevronDown size={16} /></span>
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#1A1C1E] text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
            > 
              <Plus size={18} /> New Task
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-6">
          <button 
            onClick={() => setActiveTab('all')}
            className={`pb-4 text-sm font-semibold transition-all ${activeTab === 'all' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400'}`}
          >
            All Tasks
          </button>
          <button 
            onClick={() => setActiveTab('my')}
            className={`pb-4 text-sm font-semibold transition-all ${activeTab === 'my' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400'}`}
          >
            My Tasks
          </button>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-sm font-medium">
                {activeTab === 'my' && <th className="pb-4 pl-2"><input type="checkbox" className="rounded-md border-gray-300 w-4 h-4" /></th>}
                <th className="pb-4 font-semibold text-gray-900">Task Title</th>
                {activeTab === 'all' && <th className="pb-4 font-semibold text-gray-900 text-center">Owner</th>}
                <th className="pb-4 font-semibold text-gray-900 text-center">Status</th>
                <th className="pb-4 font-semibold text-gray-900 text-center">Priority</th>
                <th className="pb-4 font-semibold text-gray-900 text-center">Deadline</th>
                <th className="pb-4 font-semibold text-gray-900 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(activeTab === 'all' ? allTasks : myTasks).map((task) => (
                <tr key={task.id} className="group hover:bg-gray-50/50 transition-colors">
                  {activeTab === 'my' && (
                    <td className="py-4 pl-2">
                      <input type="checkbox" defaultChecked={task.status === 'Completed'} className="rounded border-gray-300 w-4 h-4 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                    </td>
                  )}
                  <td className="py-4 text-sm font-medium text-gray-700 max-w-[300px] truncate">
                    {task.title}
                  </td>
                  {activeTab === 'all' && (
                    <td className="py-4">
                      <div className="flex items-center justify-center gap-2 bg-gray-50 px-2 py-1 rounded-lg w-fit mx-auto">
                        <img src={task.owner?.avatar} alt="" className="w-5 h-5 rounded-full" />
                        <span className="text-xs font-medium text-gray-600">{task.owner?.name}</span>
                      </div>
                    </td>
                  )}
                  <td className="py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusStyle(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="py-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border ${getPriorityStyle(task.priority)}`}>
                      <Flag size={10} fill="currentColor" /> {task.priority}
                    </span>
                  </td>
                  <td className="py-4 text-center">
                    <div className={`flex items-center justify-center gap-1 text-xs font-medium ${task.isRelativeDeadline ? 'text-red-500' : 'text-gray-500'}`}>
                      {task.deadline} {task.isRelativeDeadline && <Clock size={14} />}
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <button className="p-1 text-gray-400 hover:text-gray-600 border border-gray-100 rounded-lg">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* New Task Modal */}
      <NewTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </>
  );
}