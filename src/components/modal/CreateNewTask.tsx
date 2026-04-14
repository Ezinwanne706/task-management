'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { X, Calendar, ChevronLeft, ChevronDown, Plus, Search, Flag } from 'lucide-react';
import { DayPicker } from 'react-day-picker'; 
import 'react-day-picker/dist/style.css'; 
import { CreateTaskPayload, TaskStatus, TaskPriority } from '@/actions/tasks/createTask'; 
import { getMembers } from '@/actions/members/getMembers';
import { getUsersAction, User } from '@/actions/users/getAllUsers';

interface CreateTaskModalProps {
  isOpen: boolean;
  taskType: 'PERSONAL' | 'PROJECT';
  onClose: () => void;
  onSubmit: (taskData: CreateTaskPayload) => void;
  currentUserId?: string; 
  projectId?: string; 
  initialData?: any;
  projectMembers?: any[];
}

export default function CreateTaskModal({ 
  isOpen, 
  taskType,
  onClose, 
  onSubmit, 
  currentUserId,
  projectId = "PR-6DGPV2JP526JER",
  initialData 
}: CreateTaskModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('LOW');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('TO_DO');
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string>('');
  const [rawProjectMembers, setRawProjectMembers] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // --- SYNC FORM WITH INITIAL DATA (FOR EDITING) ---
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // If we are editing, fill the fields with existing data
        setTitle(initialData.task || initialData.title || '');
        setDescription(initialData.description || '');
        setTaskPriority(initialData.taskPriority || 'LOW');
        setTaskStatus(initialData.taskStatus || 'TO_DO');
        
        // Handle Date string format (YYYY-MM-DD)
        if (initialData.deadline) {
          const datePart = initialData.deadline.split('T')[0];
          setDeadline(datePart);
        }

        // Handle Assignee
        const assigneeId = initialData.assigneeIds?.[0] || 
                           initialData.assignees?.[0]?.userId || 
                           initialData.assignees?.[0]?.id;
        if (assigneeId) setSelectedAssigneeId(assigneeId);
      } else {
        // If creating new, reset fields
        setTitle('');
        setDescription('');
        setDeadline('');
        setTaskPriority('LOW');
        setTaskStatus('TO_DO');
        setSelectedAssigneeId(currentUserId || '');
      }
    }
  }, [isOpen, initialData, currentUserId]);

  useEffect(() => {
    if (!isOpen) return;
    
    const loadData = async () => {
      setIsLoading(true);
      try {
        const usersRes = await getUsersAction({ pageSize: 100 });
        if (usersRes.success) setSystemUsers(usersRes.data);

        if (taskType === 'PERSONAL') {
          if (!initialData) setSelectedAssigneeId(currentUserId || '');
        } else {
          const membersRes = await getMembers({ projectId, pageSize: 100 });
          if (membersRes.success) {
            setRawProjectMembers(membersRes.data);
            
            // Only auto-select assignee if not in edit mode
            if (!initialData) {
              const amIInProject = membersRes.data.find((m: any) => m.userId === currentUserId);
              if (amIInProject) {
                setSelectedAssigneeId(currentUserId!);
              } else if (membersRes.data.length > 0) {
                setSelectedAssigneeId(membersRes.data[0].userId);
              }
            }
          }
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [isOpen, taskType, currentUserId, projectId, initialData]);

  const finalMembers = useMemo(() => {
    return rawProjectMembers.map((m) => {
      const userMatch = systemUsers.find((u) => u.id === m.userId);
      return {
        userId: m.userId,
        firstName: userMatch?.firstName || m.user?.firstName || "Team",
        lastName: userMatch?.lastName || m.user?.lastName || "Member",
      };
    });
  }, [rawProjectMembers, systemUsers]);

  const selectedMember = finalMembers.find(m => m.userId === selectedAssigneeId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalId = taskType === 'PERSONAL' ? currentUserId : selectedAssigneeId;
    if (!title.trim() || !deadline || !finalId) return;

    onSubmit({
      title: title.trim(),
      description: description.trim() || " ", 
      deadline: new Date(`${deadline}T12:00:00`).toISOString(), 
      taskStatus,
      taskType, 
      taskPriority,
      projectId: taskType === 'PERSONAL' ? "PR-6DGPV2JP526JER" : projectId,
      assigneeIds: [finalId], 
    });
    onClose();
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
        taskType === 'PERSONAL' 
            ? 'bg-blue-50 text-blue-600 border-blue-100' 
            : 'bg-purple-50 text-purple-600 border-purple-100'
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
                        className="flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl cursor-pointer hover:border-gray-300"
                        onClick={() => setShowUserDropdown(!showUserDropdown)}
                    >
                        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                            {selectedMember?.firstName?.[0] || 'A'}
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                            {selectedMember ? `${selectedMember.firstName} ${selectedMember.lastName}` : 'Select Assignee'}
                        </span>
                        <ChevronDown className={`ml-auto w-4 h-4 text-gray-400 transition-transform ${showUserDropdown ? 'rotate-180' : ''}`} />
                    </div>

                    {showUserDropdown && (
                      <div className="absolute left-0 top-[calc(100%+5px)] w-full bg-white border border-gray-200 rounded-xl shadow-2xl z-[200] overflow-hidden">
                        <div className="p-2 bg-gray-50 border-b flex items-center gap-2">
                          <Search size={14} className="text-gray-400" />
                          <input 
                            className="bg-transparent text-xs outline-none w-full" 
                            placeholder="Search team..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-40 overflow-y-auto">
                          {finalMembers.filter(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())).map(m => (
                            <div key={m.userId} onClick={() => { setSelectedAssigneeId(m.userId); setShowUserDropdown(false); }} className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-sm">
                              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px]">{m.firstName[0]}</div>
                              {m.firstName} {m.lastName}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Task Title</label>
                <input 
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-400" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="What needs to be done?"
                  required 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                <textarea 
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none min-h-[100px] resize-none" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Add a note..."
                />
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
                  <Flag className="absolute left-4 bottom-3.5 w-4 h-4 text-green-600 fill-green-600" />
                  <ChevronDown className="absolute right-4 bottom-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="relative pb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">Deadline</label>
                <div onClick={() => setShowCalendar(!showCalendar)} className="w-full px-4 py-3 border border-gray-200 rounded-xl flex justify-between items-center text-sm cursor-pointer text-gray-500">
                  <span className={deadline ? 'text-gray-900' : ''}>{deadline || 'Select due date'}</span>
                  <Calendar className="w-4 h-4 text-gray-400" />
                </div>
                {showCalendar && (
                  <div className="absolute bottom-full left-0 mb-2 bg-white shadow-2xl rounded-2xl p-2 z-[210] border">
                    <DayPicker mode="single" onSelect={(d) => { if(d) setDeadline(d.toISOString().split('T')[0]); setShowCalendar(false); }} />
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        <div className="px-8 py-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-white rounded-b-[1.5rem]">
            <button type="button" onClick={onClose} className="px-6 py-3 text-sm font-bold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50">
                Cancel
            </button>
            <button 
                form="task-form"
                type="submit" 
                className="flex items-center gap-2 px-6 py-3 bg-[#1e1e1e] text-white rounded-xl text-sm font-bold hover:bg-black"
                disabled={!title || !deadline}
            >
                <Plus size={18} />
                {initialData ? 'Update Task' : 'Create Task'}
            </button>
        </div>
      </div>
    </div>
  );
}