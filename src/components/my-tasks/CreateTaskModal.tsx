'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Flag, Tag } from 'lucide-react';
import { DayPicker } from 'react-day-picker'; 
import 'react-day-picker/dist/style.css'; 

interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  status: string;
  type: string;
  completed: boolean;
}

interface CreateTaskModalProps {
  isOpen: boolean;
  onCloseAction: () => void;
  onCreateTaskAction: (taskData: any) => void;
  initialTask?: Task | null;  
}

export default function CreateTaskModal({ 
  isOpen, 
  onCloseAction, 
  onCreateTaskAction, 
  initialTask 
}: CreateTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'High' | 'Mid' | 'Low'>('Mid');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('To-Do');
  const [showCalendar, setShowCalendar] = useState(false);
  
  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setPriority(initialTask.priority as 'High' | 'Mid' | 'Low');
      setDueDate(initialTask.dueDate);
      setStatus(initialTask.status);
    } else {
      setTitle('');
      setDescription('');
      setPriority('Mid');
      setDueDate('');
      setStatus('To-Do');
    }
  }, [initialTask]);

  useEffect(() => {
    if (!isOpen) {
      setTitle('');
      setDescription('');
      setPriority('Mid');
      setDueDate('');
      setStatus('To-Do');
      setShowCalendar(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isEditing = !!initialTask;  

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    if (!trimmedTitle || !dueDate || !status) {
      alert('Please fill in all required fields.');  
      return;
    }
    onCreateTaskAction({
      title: trimmedTitle,
      description: trimmedDescription,
      priority,
      dueDate,
      status,
      type: 'Personal',  
      completed: status === 'Completed' ? true : false,
    });
    
    onCloseAction();
  };

  /**
   * Helper to format date without timezone shifts
   */
  const formatDateDisplay = (dateString: string) => {
    if (!dateString) return 'Select a date';
    // Split the YYYY-MM-DD and create a local date object
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 border-gray-400">
      <div className="bg-white rounded-2xl w-full max-w-md border-4 border-gray-400 ">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between ">
            <div className=' flex items-center gap-x-3'>
          <h2 className="text-lg font-semibold text-gray-900">{isEditing ? 'Edit Task' : 'New Task'}</h2>
          <span className="px-1 py-1 bg-white border border-blue-100 border-radius text-blue-600 rounded-md font-small text-sm">
              Personal
            </span> 
            </div>
          <button onClick={onCloseAction} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Task Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.x:Document Review with Project Manager"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a note"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar className="w-4 h-4 inline mr-1" />
              Due Date
            </label>
            <div className="relative w-full">
              <div 
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white flex items-center justify-between cursor-pointer focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onClick={() => setShowCalendar(!showCalendar)}
              >
                <span className={dueDate ? 'text-gray-900' : 'text-gray-500'}>
                  {formatDateDisplay(dueDate)}
                </span>
                <Calendar className="w-5 h-5 text-gray-500" />
              </div>
              
              {showCalendar && (
                <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
                  <DayPicker
                    mode="single"
                    // Correctly parse the string back to a Date object for the picker UI
                    selected={dueDate ? new Date(dueDate.replace(/-/g, '/')) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        // FIXED: Manually build the YYYY-MM-DD string using Local methods
                        const y = date.getFullYear();
                        const m = String(date.getMonth() + 1).padStart(2, '0');
                        const d = String(date.getDate()).padStart(2, '0');
                        setDueDate(`${y}-${m}-${d}`);
                      } else {
                        setDueDate('');
                      }
                      setShowCalendar(false);
                    }}
                    className="p-2"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'High' | 'Mid' | 'Low')}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="High">High</option>
                <option value="Mid">Mid</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="To-Do">To-Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCloseAction}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-black transition-colors font-medium"
            >
              {isEditing ? 'Update Task' : '+ Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}