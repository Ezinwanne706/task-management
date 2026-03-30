'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Flag, ChevronLeft, ChevronRight, ChevronDown, Plus } from 'lucide-react';
import { DayPicker } from 'react-day-picker'; 
import 'react-day-picker/dist/style.css'; 
import { Task } from '@/utils/types';


interface CreateTaskModalProps {
  isOpen: boolean;
  onCloseAction: () => void;
  onCreateTaskAction: (taskData: any) => void;
  initialTask?: any | null;  
}

export default function CreateTaskModal({ 
  isOpen, 
  onCloseAction, 
  onCreateTaskAction, 
  initialTask 
}: CreateTaskModalProps) {
  // 1. Updated State Names to match Swagger Schema
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [deadline, setdeadline] = useState('');
  const [taskStatus, setTaskStatus] = useState<'TO_DO' | 'IN_PROGRESS' | 'COMPLETED'>('TO_DO');
  const [showCalendar, setShowCalendar] = useState(false);
  
  const isEditing = !!initialTask;

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setTaskPriority(initialTask.taskPriority || 'LOW');
      setdeadline(initialTask.deadline || '');
      setTaskStatus(initialTask.taskStatus || 'TO_DO');
    } else {
      resetForm();
    }
  }, [initialTask]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setTaskPriority('LOW');
    setdeadline('');
    setTaskStatus('TO_DO');
    setShowCalendar(false);
  };

  useEffect(() => {
    if (!isOpen) resetForm();
  }, [isOpen]);

  if (!isOpen) return null;

  // Helper for display labels
  const formatLabel = (str: string) => str.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());

  const getStatusStyles = (s: string) => {
    switch (s) {
      case 'TO_DO': return 'bg-gray-100 text-gray-700 border-gray-300';
      case 'IN_PROGRESS': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'COMPLETED': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const getPriorityStyles = (p: string) => {
    switch (p) {
      case 'HIGH': return { bg: 'text-red-700 border-red-100', color: '#dc2626' };
      case 'MEDIUM': return { bg: 'text-orange-700 border-orange-100', color: '#d97706' };
      case 'LOW': return { bg: 'text-green-700 border-green-100', color: '#16a34a' };
      default: return { bg: 'text-gray-600 border-gray-100', color: '#4b5563' };
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    // 2. Payload structure matches Swagger "Request Body"
    const payload = {
      title: title.trim(),
      description: description.trim(),
      deadline: new Date(deadline).toISOString(), // Swagger expects ISO string
      overdue: new Date(deadline).toISOString(),
      taskStatus: taskStatus,
      taskType: 'PERSONAL', // Hardcoded as per current modal scope
      taskPriority: taskPriority,
      projectId: "string", // Required by Swagger schema
      assigneeIds: []      // Required by Swagger schema
    };

    onCreateTaskAction(payload);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
      <div className="relative bg-white rounded-[2rem] w-full max-w-md border-8 border-gray-100 shadow-xl overflow-hidden">
        
        {/* Header Section */}
        <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-gray-400">
            <ChevronLeft className="w-4 h-4 cursor-pointer hover:text-gray-900" onClick={onCloseAction} />
            <nav className="flex items-center gap-2 text-xs">
              <span className="hover:text-gray-900">Home</span>
              <span>/</span>
              <span className="text-gray-900 font-medium">{isEditing ? 'Edit Task' : 'New Task'}</span>
            </nav>
          </div>
          <button onClick={onCloseAction} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="px-6 pt-5 flex items-center gap-3">
          <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Task' : 'New Task'}</h2>
          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100 text-[10px] font-bold">
            PERSONAL
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Task Title</label>
            <input
              type="text"
              value={title}
              placeholder='ex.: Document Review'
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
            <textarea
              value={description}
              placeholder='Add a note'
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700">Status</label>
              <div className="relative flex items-center w-full px-3 py-2 border border-gray-300 rounded-lg">
                <div className={`px-3 py-1 rounded-full text-[11px] font-bold border ${getStatusStyles(taskStatus)}`}>
                  {formatLabel(taskStatus)}
                </div>
                <select
                  value={taskStatus}
                  onChange={(e) => setTaskStatus(e.target.value as any)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                >
                  <option value="TO_DO">To-Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                <ChevronDown className="ml-auto w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700">Priority</label>
              <div className="relative flex items-center w-full px-3 py-2 border border-gray-300 rounded-lg">
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${getPriorityStyles(taskPriority).bg}`}>
                  <Flag className="w-3 h-3" style={{ fill: getPriorityStyles(taskPriority).color, color: getPriorityStyles(taskPriority).color }} />
                  {taskPriority}
                </div>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as any)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Mid</option>
                  <option value="HIGH">High</option>
                </select>
                <ChevronDown className="ml-auto w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Due Date</label>
            <div className="relative">
              <div 
                onClick={() => setShowCalendar(!showCalendar)} 
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg flex justify-between items-center text-sm cursor-pointer hover:border-blue-400 transition-all"
              >
                <span className={deadline ? "text-gray-900" : "text-gray-400"}>
                  {deadline || 'Select a date'}
                </span>
                <Calendar className="w-4 h-4 text-gray-400" />
              </div>

              {showCalendar && (
                <div className="absolute left-0 bottom-full mb-2 z-[110] bg-white border border-gray-200 rounded-xl shadow-2xl p-2">
                  <DayPicker 
                    mode="single" 
                    selected={deadline ? new Date(deadline) : undefined} 
                    onSelect={(d) => { 
                      if(d) {
                        setdeadline(d.toISOString().split('T')[0]);
                      }
                      setShowCalendar(false); 
                    }} 
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="button" 
              onClick={onCloseAction} 
              className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 border border-gray-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-6 py-2 bg-black text-white rounded-xl font-bold text-sm hover:opacity-90 transition-all flex items-center gap-2 active:scale-95"
            >
              {!isEditing && <Plus className="w-4 h-4" />}
              {isEditing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}