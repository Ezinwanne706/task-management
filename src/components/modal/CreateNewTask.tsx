'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { X, Calendar, ChevronLeft, ChevronDown, Plus, Search, Flag, AlertCircle, UserMinus } from 'lucide-react';
import { DayPicker } from 'react-day-picker'; 
import 'react-day-picker/dist/style.css'; 
import { CreateTaskPayload, TaskStatus, TaskPriority } from '@/actions/tasks/createTask'; 
import { assignTaskAction } from '@/actions/tasks/assignTask'; 
import { getMembers } from '@/actions/members/getMembers';
import { getUsersAction, User } from '@/actions/users/getAllUsers';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { format, isAfter, startOfDay } from 'date-fns';
import toast from 'react-hot-toast';

interface CreateTaskModalProps {
  isOpen: boolean;
  taskType: 'PERSONAL' | 'PROJECT';
  onClose: () => void;
  onSubmit: (taskData: CreateTaskPayload) => void;
  currentUserId?: string; 
  projectId?: string; 
  projectDeadline?: string; 
  initialData?: any;
  projectMembers?: any[];
}

export default function CreateTaskModal({ 
  isOpen, 
  taskType,
  onClose, 
  onSubmit, 
  currentUserId,
  projectId,
  projectDeadline,
  initialData,
  projectMembers
}: CreateTaskModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false); // Track submission state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('LOW');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('TO_DO');
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string>('');
  
  const [rawProjectMembers, setRawProjectMembers] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const maxDate = useMemo(() => projectDeadline ? new Date(projectDeadline) : null, [projectDeadline]);

  // Click outside implementation for assignee dropdown dismissal
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title || initialData.task || '');
        setDescription(initialData.description || '');
        setTaskPriority(initialData.taskPriority || 'LOW');
        setTaskStatus(initialData.taskStatus || 'TO_DO');
        if (initialData.deadline) {
          setDeadline(format(new Date(initialData.deadline), 'yyyy-MM-dd'));
        }
        // Extract existing assignee if available
        const existingAssignee = initialData.assignees?.[0]?.userId || initialData.assigneeId || '';
        setSelectedAssigneeId(existingAssignee);
      } else {
        setTitle('');
        setDescription('');
        setDeadline('');
        setTaskPriority('LOW');
        setTaskStatus('TO_DO');
        setSelectedAssigneeId(taskType === 'PROJECT' ? (currentUserId || '') : '');
      }
    }
  }, [isOpen, initialData, currentUserId, taskType]);

  useEffect(() => {
    if (!isOpen) return;
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [usersRes, deptsRes] = await Promise.all([
          getUsersAction({ pageSize: 100 }),
          getDepartmentsAction({ pageSize: 100 })
        ]);
        
        if (usersRes?.success) setSystemUsers(usersRes.data);
        if (deptsRes?.success) setDepartments(deptsRes.data || []);

        if (taskType === 'PROJECT' && projectId) {
          const membersRes = await getMembers({ projectId, pageSize: 100 });
          if (membersRes?.success) {
            setRawProjectMembers(membersRes.data);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [isOpen, taskType, projectId]);

  // Gather user metadata profiles dynamically (Name, UserType, and Department Name lookup)
  const finalMembers = useMemo(() => {
    return rawProjectMembers.map((m) => {
      const userMatch = systemUsers.find((u) => u.id === m.userId || u.userId === m.userId);
      
      let userType = "";
      let deptName = "General";

      if (userMatch) {
        userType = (userMatch as any).userType || (userMatch as any).role || "";
        const deptMatch = departments.find(d => d.id === userMatch.departmentId);
        if (deptMatch) deptName = deptMatch.name || deptMatch.departmentName || "General";
      }
      
      // Compute tracking subtitle block layout
      const dynamicSubtitle = userType ? `${userType} • ${deptName}` : deptName;

      return {
        userId: m.userId,
        firstName: userMatch?.firstName || m.user?.firstName || "Team",
        lastName: userMatch?.lastName || m.user?.lastName || "Member",
        subtitle: dynamicSubtitle,
      };
    });
  }, [rawProjectMembers, systemUsers, departments]);

  const selectedMember = finalMembers.find(m => m.userId === selectedAssigneeId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline || isSubmitting) return;

    if (taskType === 'PROJECT' && maxDate && isAfter(startOfDay(new Date(deadline)), startOfDay(maxDate))) {
      toast.error("Task deadline cannot exceed project deadline.");
      return;
    }

    setIsSubmitting(true);
    const submissionDate = new Date(`${deadline}T12:00:00Z`);

    try {
      // 1. Handle Assignee Logic for Edit Mode
      if (initialData?.id && taskType === 'PROJECT' && selectedAssigneeId) {
        const currentAssignee = initialData.assignees?.[0]?.userId || initialData.assigneeId;
        
        // Only call assign endpoint if the assignee has actually changed
        if (selectedAssigneeId !== currentAssignee) {
          await assignTaskAction(initialData.id, { userIds: [selectedAssigneeId] });
        }
      }

      // 2. Prepare Standard Payload
      const payload: CreateTaskPayload = {
        title: title.trim(),
        description: description.trim() || " ",
        deadline: submissionDate.toISOString(),
        taskStatus,
        taskType,
        taskPriority,
        projectId: taskType === 'PERSONAL' ? null : projectId, 
        assigneeIds: taskType === 'PERSONAL' || !selectedAssigneeId ? [] : [selectedAssigneeId],
      };

      // 3. Submit main task data
      await onSubmit(payload);
      onClose();
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to save task changes");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/20 backdrop-blur-[2px] p-4" onClick={onClose}>
      <div className="relative w-full max-w-[540px] max-h-[90vh] bg-white rounded-[1.5rem] shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        
        <div className="px-8 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm font-medium">
              <ChevronLeft size={16} />
              <span>Home</span>
              <span>/</span>
              <span className="text-gray-900">{initialData ? 'Edit Task' : 'New Task'}</span>
            </div>
            <button onClick={onClose} className="hover:bg-gray-100 p-1 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-2xl font-bold text-gray-900">{initialData ? 'Edit Task' : 'New Task'}</h2>
            <span className={`px-3 py-1 text-[11px] font-bold rounded-lg border uppercase tracking-wider ${
                taskType === 'PERSONAL' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-purple-50 text-purple-600 border-purple-100'
            }`}>
              {taskType}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-4 custom-scrollbar">
          {isLoading ? (
            <div className="py-20 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
          ) : (
            <form id="task-form" onSubmit={handleSubmit} className="space-y-5">
              
              {taskType === 'PROJECT' && (
                <div className="relative" ref={dropdownRef}>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Assignee</label>
                  <div 
                    className="flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 transition-all bg-white"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                  >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white uppercase ${selectedMember ? 'bg-blue-600' : 'bg-gray-200'}`}>
                      {selectedMember ? selectedMember.firstName[0] : <UserMinus size={14} className="text-gray-500" />}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className={`text-sm font-bold truncate ${selectedMember ? 'text-gray-900' : 'text-gray-400'}`}>
                        {selectedMember ? `${selectedMember.firstName} ${selectedMember.lastName}` : 'Unassigned'}
                        </span>
                        {selectedMember ? (
                          <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider truncate">{selectedMember.subtitle}</span>
                        ) : (
                          <span className="text-[10px] text-gray-400">Click to assign team member</span>
                        )}
                    </div>
                    <ChevronDown className={`ml-auto w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${showUserDropdown ? 'rotate-180' : ''}`} />
                  </div>

                  {showUserDropdown && (
                    <div className="absolute left-0 top-[calc(100%+5px)] w-full bg-white border border-gray-200 rounded-xl shadow-2xl z-[200] overflow-hidden">
                      <div className="p-2 bg-gray-50 border-b flex items-center gap-2">
                        <Search size={14} className="text-gray-400" />
                        <input className="bg-transparent text-xs outline-none w-full" placeholder="Search team..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onClick={(e) => e.stopPropagation()} />
                      </div>
                      <div className="max-h-56 overflow-y-auto">
                        <div 
                          onClick={() => { setSelectedAssigneeId(''); setShowUserDropdown(false); }} 
                          className="px-4 py-3 hover:bg-red-50 cursor-pointer flex items-center gap-3 text-sm border-b border-gray-50 group"
                        >
                          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-red-100">
                             <UserMinus size={14} className="text-gray-400 group-hover:text-red-500" />
                          </div>
                          <span className="font-bold text-gray-500 group-hover:text-red-600 italic">None (Unassigned)</span>
                        </div>

                        {finalMembers.filter(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())).map(m => (
                          <div key={m.userId} onClick={() => { setSelectedAssigneeId(m.userId); setShowUserDropdown(false); }} className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">{m.firstName[0]}</div>
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-gray-900 truncate">{m.firstName} {m.lastName}</span>
                                {m.userId === currentUserId && <span className="text-[9px] bg-blue-600 text-white px-1.5 py-0.5 rounded flex-shrink-0">You</span>}
                              </div>
                              <span className="text-[11px] text-gray-500 uppercase tracking-wider font-bold truncate">{m.subtitle}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Task Title</label>
                <input className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-400" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" required />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                <textarea className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none min-h-[100px] resize-none" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add a note..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
                  <select value={taskStatus} onChange={(e) => setTaskStatus(e.target.value as any)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white outline-none appearance-none">
                      <option value="TO_DO">To-do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                  </select>
                  <ChevronDown className="absolute right-4 bottom-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Priority</label>
                  <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as any)} className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm bg-white outline-none appearance-none">
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                  </select>
                  <Flag className={`absolute left-4 bottom-3.5 w-4 h-4 transition-colors ${
                      taskPriority === 'HIGH' ? 'text-red-600 fill-red-600' : taskPriority === 'MEDIUM' ? 'text-amber-500 fill-amber-500' : 'text-green-600 fill-green-600'
                  }`} />
                  <ChevronDown className="absolute right-4 bottom-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="relative pb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">Deadline</label>
                <div onClick={() => setShowCalendar(!showCalendar)} className="w-full px-4 py-3 border border-gray-200 rounded-xl flex justify-between items-center text-sm cursor-pointer text-gray-500">
                  <span className={deadline ? 'text-gray-900' : ''}>{deadline || 'Select due date'}</span>
                  <Calendar className="w-4 h-4 text-gray-400" />
                </div>
                
                {taskType === 'PROJECT' && maxDate && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-600 font-medium">
                    <AlertCircle size={12} />
                    <span>Project deadline: {format(maxDate, 'MMM dd, yyyy')}</span>
                  </div>
                )}

                {showCalendar && (
                  <div className="absolute bottom-full left-0 mb-2 bg-white shadow-2xl rounded-2xl p-2 z-[210] border">
                    <DayPicker 
                        mode="single" 
                        selected={deadline ? new Date(deadline) : undefined}
                        disabled={taskType === 'PROJECT' && maxDate ? { after: maxDate } : undefined}
                        onSelect={(d) => { 
                            if(d) setDeadline(format(d, 'yyyy-MM-dd')); 
                            setShowCalendar(false); 
                        }} 
                    />
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        <div className="px-8 py-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-white rounded-b-[1.5rem]">
          <button type="button" onClick={onClose} className="px-6 py-3 text-sm font-bold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button 
            form="task-form" 
            type="submit" 
            className="flex items-center gap-2 px-6 py-3 bg-[#1e1e1e] text-white rounded-xl text-sm font-bold hover:bg-black transition-all active:scale-95 disabled:opacity-50" 
            disabled={!title || !deadline || isSubmitting}
          >
            {isSubmitting ? <span className="animate-spin mr-2">◌</span> : <Plus size={18} />}
            {initialData ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}