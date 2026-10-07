"use client";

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
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-[110] m-auto max-h-[90vh] w-[90%] max-w-lg overflow-y-auto rounded-3xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-2xl"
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
                  <div className="flex items-center justify-between border-b border-[var(--pt-border)] px-6 py-4">
                    <div>
                      <p className="mb-1 text-sm text-[var(--pt-muted)]">Home / {isEditing ? 'Edit Task' : 'New Task'}</p>
                      <div className="flex items-center gap-3">
                        <h1 className="text-4xl font-bold text-[var(--pt-text)]">
                          {isEditing ? 'Edit Task' : 'New Task'}
                        </h1>
                        {!isEditing && (
                          <span className="rounded-full bg-[var(--pt-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--pt-accent)]">
                            {taskType}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)] disabled:opacity-50"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="space-y-6 px-6 py-6">
                    {isLoading ? (
                      <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[var(--pt-accent)]"></div></div>
                    ) : (
                      <>
                        {/* Assignee - TOP (PROJECT ONLY) */}
                        {taskType === 'PROJECT' && (
                          <div className="relative" ref={dropdownRef}>
                            <label className="mb-3 block text-sm font-bold text-[var(--pt-text)]">Assignee</label>
                            <div 
                              className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 transition-all hover:border-[var(--pt-accent-soft)]"
                              onClick={() => setShowUserDropdown(!showUserDropdown)}
                            >
                              <div className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white uppercase ${currentSelectedMember ? 'bg-[var(--pt-accent)]' : 'bg-[var(--pt-surface-hover)]'}`}>
                                {currentSelectedMember ? currentSelectedMember.firstName[0] : <UserMinus size={14} className="text-[var(--pt-muted)]" />}
                              </div>
                              <div className="flex min-w-0 flex-col">
                                <span className={`truncate text-sm font-bold ${currentSelectedMember ? 'text-[var(--pt-text)]' : 'text-[var(--pt-muted)]'}`}>
                                  {currentSelectedMember ? `${currentSelectedMember.firstName} ${currentSelectedMember.lastName}` : 'Unassigned'}
                                </span>
                                {currentSelectedMember ? (
                                  <span className="truncate text-[10px] font-medium tracking-wider text-[var(--pt-muted)] uppercase">{currentSelectedMember.subtitle}</span>
                                ) : (
                                  <span className="text-[10px] text-[var(--pt-muted)]">Click to assign team member</span>
                                )}
                              </div>
                              <ChevronDown className={`ml-auto h-4 w-4 flex-shrink-0 text-[var(--pt-muted)] transition-transform ${showUserDropdown ? 'rotate-180' : ''}`} />
                            </div>

                            {showUserDropdown && (
                              <div className="absolute top-[calc(100%+5px)] left-0 z-[200] w-full overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-2xl">
                                <div className="flex items-center gap-2 border-b border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-2">
                                  <Search size={14} className="text-[var(--pt-muted)]" />
                                  <input className="w-full bg-transparent text-xs text-[var(--pt-text)] outline-none placeholder:text-[var(--pt-muted)]" placeholder="Search team..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onClick={(e) => e.stopPropagation()} />
                                </div>
                                <div className="max-h-56 overflow-y-auto">
                                  <div 
                                    onClick={() => { setFieldValue('selectedAssigneeId', ''); setShowUserDropdown(false); }} 
                                    className="group flex cursor-pointer items-center gap-3 border-b border-[var(--pt-border)] px-4 py-3 text-sm hover:bg-red-50 dark:hover:bg-red-950/40"
                                  >
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--pt-surface-hover)] group-hover:bg-red-100 dark:group-hover:bg-red-950/60">
                                      <UserMinus size={14} className="text-[var(--pt-muted)] group-hover:text-red-500" />
                                    </div>
                                    <span className="font-bold text-[var(--pt-muted)] italic group-hover:text-red-600 dark:group-hover:text-red-400">None (Unassigned)</span>
                                  </div>

                                  {finalMembers.filter(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())).map((m, index) => (
                                    <div key={m.userId || `member-${index}`} onClick={() => { setFieldValue('selectedAssigneeId', m.userId); setShowUserDropdown(false); }} className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-[var(--pt-accent-soft)]">
                                      <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[var(--pt-accent-soft)] text-[10px] font-bold text-[var(--pt-accent)]">{m.firstName[0]}</div>
                                      <div className="flex min-w-0 flex-col">
                                        <div className="flex items-center gap-2">
                                          <span className="truncate text-sm font-bold text-[var(--pt-text)]">{m.firstName} {m.lastName}</span>
                                          {m.userId === currentUserId && <span className="flex-shrink-0 rounded bg-[var(--pt-accent)] px-1.5 py-0.5 text-[9px] text-white">You</span>}
                                        </div>
                                        <span className="truncate text-[11px] font-bold tracking-wider text-[var(--pt-muted)] uppercase">{m.subtitle}</span>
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
                          <label className="mb-3 block text-sm font-bold text-[var(--pt-text)]">
                            Task Title {!isEditing && <span className="text-red-500">*</span>}
                          </label>
                          <Field
                            as="input"
                            type="text"
                            name="title"
                            placeholder="What needs to be done?"
                            className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-[var(--pt-text)] placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:outline-none"
                          />
                          {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
                        </div>

                        {/* Description */}
                        <div>
                          <label className="mb-3 block text-sm font-bold text-[var(--pt-text)]">
                            Description
                          </label>
                          <Field
                            as="textarea"
                            name="description"
                            rows={4}
                            placeholder="Add a note..."
                            className="w-full resize-none rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-[var(--pt-text)] placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:outline-none"
                          />
                        </div>

                        {/* Status & Priority Grid */}
                        <div className="grid grid-cols-2 gap-6">
                          {/* Status */}
                          <div>
                            <label className="mb-3 block text-sm font-bold text-[var(--pt-text)]">
                              Status {!isEditing && <span className="text-red-500">*</span>}
                            </label>
                            <div className="relative">
                              <Field
                                as="select"
                                name="taskStatus"
                                className="w-full appearance-none rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-[var(--pt-text)] focus:border-[var(--pt-accent)] focus:outline-none"
                              >
                                <option value="TO_DO">To-do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                              </Field>
                              <div className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
                                <StatusBadge status={mapStatusToBadge(values.taskStatus)} />
                              </div>
                              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[var(--pt-muted)]" size={20} />
                            </div>
                            {errors.taskStatus && <p className="mt-1 text-xs text-red-500">{errors.taskStatus}</p>}
                          </div>

                          {/* Priority */}
                          <div>
                            <label className="mb-3 block text-sm font-bold text-[var(--pt-text)]">
                              Priority {!isEditing && <span className="text-red-500">*</span>}
                            </label>
                            <div className="relative">
                              <Field
                                as="select"
                                name="taskPriority"
                                className="w-full appearance-none rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-[var(--pt-text)] focus:border-[var(--pt-accent)] focus:outline-none"
                              >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                              </Field>
                              <div className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
                                <PriorityBadge priority={mapPriorityToBadge(values.taskPriority)} />
                              </div>
                              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[var(--pt-muted)]" size={20} />
                            </div>
                            {errors.taskPriority && <p className="mt-1 text-xs text-red-500">{errors.taskPriority}</p>}
                          </div>
                        </div>

                        {/* Deadline with Calendar Picker */}
                        <div className="relative pb-4">
                          <label className="mb-3 block text-sm font-bold text-[var(--pt-text)]">
                            Deadline {!isEditing && <span className="text-red-500">*</span>}
                          </label>
                          <div onClick={() => setShowCalendar(!showCalendar)} className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-sm text-[var(--pt-muted)]">
                            <span className={values.deadline ? 'text-[var(--pt-text)]' : ''}>{values.deadline || 'Select due date'}</span>
                            <Calendar className="h-5 w-5 text-[var(--pt-muted)]" />
                          </div>

                          {showCalendar && (
                            <div className="absolute bottom-full left-0 z-[210] mb-2 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 shadow-2xl">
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
                          {errors.deadline && <p className="mt-1 text-xs text-red-500">{errors.deadline}</p>}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-end gap-4 border-t border-[var(--pt-border)] px-6 py-6">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="rounded-xl border border-[var(--pt-border)] px-8 py-3 font-bold text-[var(--pt-muted)] transition hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-8 py-3 font-bold text-[var(--pt-btn-primary-text)] transition hover:bg-[var(--pt-btn-primary-hover)] disabled:opacity-50"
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