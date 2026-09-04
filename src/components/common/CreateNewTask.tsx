'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { X, Loader2, ChevronDown, Calendar, Search, UserMinus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DayPicker } from 'react-day-picker'; 
import 'react-day-picker/dist/style.css';
import { Task } from '@/utils/types';
import { useUser } from '@/context/UserContext';
import { getMembers } from '@/actions/members/getMembers';
import { getUsersAction, User } from '@/actions/users/getAllUsers';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { format } from 'date-fns';

interface CreateNewTaskProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData?: Task | null;
  taskType: 'PERSONAL' | 'PROJECT';
  currentUserId?: string;
  projectId?: string;
  projectMembers?: any[]; // ✅ Added - pass members from parent
}

// Validation schema for CREATE mode
const createValidationSchema = Yup.object().shape({
  title: Yup.string().required('Task title is required'),
  taskStatus: Yup.string().required('Status is required'),
  taskPriority: Yup.string().required('Priority is required'),
  deadline: Yup.string().required('Deadline is required'),
});

// Validation schema for UPDATE mode (no required fields)
const updateValidationSchema = Yup.object().shape({});

const mapPriorityToBadge = (priority: string): 'LOW' | 'MID' | 'HIGH' => {
  switch (priority) {
    case 'HIGH': return 'HIGH';
    case 'MEDIUM': return 'MID';
    case 'LOW': return 'LOW';
    default: return 'LOW';
  }
};

const mapStatusToBadge = (status: string) => {
  switch (status) {
    case 'TO_DO': return 'TO_DO';
    case 'IN_PROGRESS': return 'IN_PROGRESS';
    case 'COMPLETED': return 'COMPLETED';
    default: return 'TO_DO';
  }
};

export default function CreateNewTask({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  taskType,
  currentUserId,
  projectId,
  projectMembers, // ✅ Added
}: CreateNewTaskProps) {
  const { realUser } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [rawProjectMembers, setRawProjectMembers] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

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

        // ✅ Use provided projectMembers if available, otherwise fetch
        if (projectMembers && Array.isArray(projectMembers) && projectMembers.length > 0) {
          setRawProjectMembers(projectMembers);
        } else if (taskType === 'PROJECT' && projectId) {
          const membersRes = await getMembers({ projectId, pageSize: 100 });
          if (membersRes?.success) {
            setRawProjectMembers(membersRes.data || []);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [isOpen, taskType, projectId]); // ✅ Removed projectMembers to prevent dependency array errors

  // Gather user metadata profiles dynamically (Name, UserType, and Department Name lookup)
  const finalMembers = useMemo(() => {
    if (!rawProjectMembers || rawProjectMembers.length === 0) return [];
    
    return rawProjectMembers.map((m) => {
      // Handle different member data structures
      const userId = m.userId || m.id || m.user?.id;
      const userObj = m.user || {}; // Fallback to empty object
      
      const userMatch = systemUsers.find((u) => 
        u.id === userId || u.userId === userId
      );
      
      let userType = "";
      let deptName = "General";

      if (userMatch) {
        userType = (userMatch as any).userType || (userMatch as any).role || "";
        const deptMatch = departments.find(d => d.id === userMatch.departmentId);
        if (deptMatch) deptName = deptMatch.name || deptMatch.departmentName || "General";
      }
      
      const dynamicSubtitle = userType ? `${userType} • ${deptName}` : deptName;

      return {
        userId: userId,
        firstName: userMatch?.firstName || userObj.firstName || m.firstName || "Team",
        lastName: userMatch?.lastName || userObj.lastName || m.lastName || "Member",
        subtitle: dynamicSubtitle,
      };
    });
  }, [rawProjectMembers, systemUsers, departments]);

  const isEditing = !!initialData;
  const validationSchema = isEditing ? updateValidationSchema : createValidationSchema;

  const initialValues = {
    title: initialData?.title || '',
    description: initialData?.description || '',
    taskStatus: initialData?.taskStatus || 'TO_DO',
    taskPriority: initialData?.taskPriority || 'LOW',
    deadline: initialData?.deadline ? new Date(initialData.deadline).toISOString().split('T')[0] : '',
    taskType: taskType,
    selectedAssigneeId: initialData?.assigneeIds?.[0] || '',
  };

  const handleFormSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      // Convert deadline to ISO format
      const submissionDate = values.deadline ? new Date(`${values.deadline}T12:00:00Z`) : null;
      
      const payload = {
        title: values.title,
        description: values.description,
        taskStatus: values.taskStatus,
        taskType: values.taskType,
        taskPriority: values.taskPriority,
        deadline: submissionDate?.toISOString() || '',
        projectId: taskType === 'PERSONAL' ? null : projectId, // ✅ Fixed - use actual projectId
        assigneeIds: taskType === 'PROJECT' && values.selectedAssigneeId ? [values.selectedAssigneeId] : [],
      };
      await onSubmit(payload);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 m-auto w-[90%] max-w-lg max-h-[90vh] bg-white rounded-3xl shadow-2xl z-[110] overflow-y-auto"
          >
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleFormSubmit}
              enableReinitialize
            >
              {({ values, errors, setFieldValue, isSubmitting }) => {
                // ✅ Compute selectedMember from current form values
                const currentSelectedMember = finalMembers.find(m => m.userId === values.selectedAssigneeId);
                
                return (
                  <Form noValidate>
                  {/* Header */}
                  <div className="px-6 py-4 flex items-center justify-between border-b border-gray-200">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Home / {isEditing ? 'Edit Task' : 'New Task'}</p>
                      <div className="flex items-center gap-3">
                        <h1 className="text-4xl font-bold text-gray-900">
                          {isEditing ? 'Edit Task' : 'New Task'}
                        </h1>
                        {!isEditing && (
                          <span className="px-3 py-1 bg-blue-100 text-blue-600 text-xs font-bold rounded-full">
                            {taskType}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="px-6 py-6 space-y-6">
                    {isLoading ? (
                      <div className="py-20 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
                    ) : (
                      <>
                        {/* Assignee - TOP (PROJECT ONLY) */}
                        {taskType === 'PROJECT' && (
                          <div className="relative" ref={dropdownRef}>
                            <label className="block text-sm font-bold text-gray-900 mb-3">Assignee</label>
                            <div 
                              className="flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 transition-all bg-white"
                              onClick={() => setShowUserDropdown(!showUserDropdown)}
                            >
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white uppercase ${currentSelectedMember ? 'bg-blue-600' : 'bg-gray-200'}`}>
                                {currentSelectedMember ? currentSelectedMember.firstName[0] : <UserMinus size={14} className="text-gray-500" />}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className={`text-sm font-bold truncate ${currentSelectedMember ? 'text-gray-900' : 'text-gray-400'}`}>
                                  {currentSelectedMember ? `${currentSelectedMember.firstName} ${currentSelectedMember.lastName}` : 'Unassigned'}
                                </span>
                                {currentSelectedMember ? (
                                  <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider truncate">{currentSelectedMember.subtitle}</span>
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
                                    onClick={() => { setFieldValue('selectedAssigneeId', ''); setShowUserDropdown(false); }} 
                                    className="px-4 py-3 hover:bg-red-50 cursor-pointer flex items-center gap-3 text-sm border-b border-gray-50 group"
                                  >
                                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-red-100">
                                      <UserMinus size={14} className="text-gray-400 group-hover:text-red-500" />
                                    </div>
                                    <span className="font-bold text-gray-500 group-hover:text-red-600 italic">None (Unassigned)</span>
                                  </div>

                                  {finalMembers.filter(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())).map((m, index) => (
                                    <div key={m.userId || `member-${index}`} onClick={() => { setFieldValue('selectedAssigneeId', m.userId); setShowUserDropdown(false); }} className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer flex items-center gap-3">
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

                        {/* Task Title */}
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-3">
                            Task Title {!isEditing && <span className="text-red-500">*</span>}
                          </label>
                          <Field
                            as="input"
                            type="text"
                            name="title"
                            placeholder="What needs to be done?"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 text-gray-900 placeholder:text-gray-400"
                          />
                          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                        </div>

                        {/* Description */}
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-3">
                            Description
                          </label>
                          <Field
                            as="textarea"
                            name="description"
                            rows={4}
                            placeholder="Add a note..."
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 text-gray-900 placeholder:text-gray-400 resize-none"
                          />
                        </div>

                        {/* Status & Priority Grid */}
                        <div className="grid grid-cols-2 gap-6">
                          {/* Status */}
                          <div>
                            <label className="block text-sm font-bold text-gray-900 mb-3">
                              Status {!isEditing && <span className="text-red-500">*</span>}
                            </label>
                            <div className="relative">
                              <Field
                                as="select"
                                name="taskStatus"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 appearance-none bg-white text-gray-700"
                              >
                                <option value="TO_DO">To-do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                              </Field>
                              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <StatusBadge status={mapStatusToBadge(values.taskStatus)} />
                              </div>
                              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                            </div>
                            {errors.taskStatus && <p className="text-red-500 text-xs mt-1">{errors.taskStatus}</p>}
                          </div>

                          {/* Priority */}
                          <div>
                            <label className="block text-sm font-bold text-gray-900 mb-3">
                              Priority {!isEditing && <span className="text-red-500">*</span>}
                            </label>
                            <div className="relative">
                              <Field
                                as="select"
                                name="taskPriority"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 appearance-none bg-white text-gray-700"
                              >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                              </Field>
                              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <PriorityBadge priority={mapPriorityToBadge(values.taskPriority)} />
                              </div>
                              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                            </div>
                            {errors.taskPriority && <p className="text-red-500 text-xs mt-1">{errors.taskPriority}</p>}
                          </div>
                        </div>

                        {/* Deadline with Calendar Picker */}
                        <div className="relative pb-4">
                          <label className="block text-sm font-bold text-gray-900 mb-3">
                            Deadline {!isEditing && <span className="text-red-500">*</span>}
                          </label>
                          <div onClick={() => setShowCalendar(!showCalendar)} className="w-full px-4 py-3 border border-gray-200 rounded-xl flex justify-between items-center text-sm cursor-pointer text-gray-500">
                            <span className={values.deadline ? 'text-gray-900' : ''}>{values.deadline || 'Select due date'}</span>
                            <Calendar className="w-5 h-5 text-gray-400" />
                          </div>

                          {showCalendar && (
                            <div className="absolute bottom-full left-0 mb-2 bg-white shadow-2xl rounded-2xl p-2 z-[210] border">
                              <DayPicker 
                                mode="single" 
                                selected={values.deadline ? new Date(values.deadline) : undefined}
                                onSelect={(d) => { 
                                  if(d) setFieldValue('deadline', format(d, 'yyyy-MM-dd')); 
                                  setShowCalendar(false); 
                                }} 
                              />
                            </div>
                          )}
                          {errors.deadline && <p className="text-red-500 text-xs mt-1">{errors.deadline}</p>}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-6 py-6 border-t border-gray-200 flex items-center justify-end gap-4">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="px-8 py-3 border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50 disabled:opacity-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-8 py-3 bg-gray-900 hover:bg-gray-950 text-white font-bold rounded-xl flex items-center gap-2 disabled:opacity-50 transition"
                    >
                      {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                      + {isEditing ? 'Update' : 'Create Task'}
                    </button>
                  </div>
                </Form>
                );
              }}
            </Formik>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}