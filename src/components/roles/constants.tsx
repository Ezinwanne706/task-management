// src/components/roles/constants.ts

import {
	ShieldCheck,
	UserPlus,
	Building2,
	FolderPlus,
	Trash2,
	Eye,
	UserCog,
	CheckCircle2,
	Edit3,
} from 'lucide-react';
import { Permission, Role } from './types';

// Mock data for when API fails
export const MOCK_ROLES: Role[] = [
	{
		id: 'R-MAB7KX282P',
		name: 'FRONTEND DEVELOPER',
		createdAt: '2026-04-17T13:29:06.047Z',
		status: 'ACTIVE',
	},
	{
		id: 'R-0RT0ARPPW8',
		name: 'BACKEND DEVELOPER',
		createdAt: '2026-04-18T20:31:04.674Z',
		status: 'ACTIVE',
	},
	{
		id: 'R-FRDS39GBG8',
		name: 'MANAGEMENT',
		createdAt: '2026-04-17T13:20:18.100Z',
		status: 'ACTIVE',
	},
];

// Complete permissions list from backend (validated)
export const PERMISSIONS: Permission[] = [
	// User Management
	{
		id: 'CAN_SUSPEND_USER',
		label: 'Suspend User',
		description: 'Suspend user accounts.',
		icon: (
			<UserCog
				size={20}
				className='text-red-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_DELETE_USER',
		label: 'Delete User',
		description: 'Permanently delete user accounts.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_INVITE_USER',
		label: 'Invite User',
		description: 'Send invitations to new team members.',
		icon: (
			<UserPlus
				size={20}
				className='text-green-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_ADD_USER_TO_ROLE',
		label: 'Add User to Role',
		description: 'Assign users to specific roles.',
		icon: (
			<UserCog
				size={20}
				className='text-purple-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_EDIT_USER',
		label: 'Edit User',
		description: 'Modify user details and permissions.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'User Management',
	},

	// Role Management
	{
		id: 'CAN_CREATE_ROLE',
		label: 'Create Roles',
		description: 'Define new roles and permission sets.',
		icon: (
			<ShieldCheck
				size={20}
				className='text-blue-500'
			/>
		),
		category: 'Role Management',
	},
	{
		id: 'CAN_UPDATE_ROLE',
		label: 'Update Roles',
		description: 'Modify existing role permissions.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'Role Management',
	},
	{
		id: 'CAN_DELETE_ROLE',
		label: 'Delete Roles',
		description: 'Remove existing roles from the system.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Role Management',
	},

	// NEW PERMISSION
	// {
	// 	id: 'CAN_MANAGE_APPROVAL_WORKFLOW',
	// 	label: 'Manage Approval Workflow',
	// 	description: 'Create, edit, and manage approval workflows.',
	// 	icon: (
	// 		<CheckCircle2
	// 			size={20}
	// 			className='text-emerald-500'
	// 		/>
	// 	),
	// 	category: 'Role Management',
	// },

	// Organization Management
	{
		id: 'CAN_CREATE_ORGANIZATION',
		label: 'Create Organization',
		description: 'Create new organizations within the platform.',
		icon: (
			<Building2
				size={20}
				className='text-blue-500'
			/>
		),
		category: 'Organization',
	},
	{
		id: 'CAN_DELETE_ORGANIZATION',
		label: 'Delete Organization',
		description: 'Remove organizations from the platform.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Organization',
	},
	// Project Management
	{
		id: 'CAN_CREATE_PROJECT',
		label: 'Create Projects',
		description: 'Initiate new projects and workspaces.',
		icon: (
			<FolderPlus
				size={20}
				className='text-green-500'
			/>
		),
		category: 'Project',
	},
	{
		id: 'CAN_UPDATE_PROJECT',
		label: 'Update Projects',
		description: 'Modify project details and settings.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'Project',
	},
	{
		id: 'CAN_DELETE_PROJECT',
		label: 'Delete Projects',
		description: 'Remove projects from the workspace.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Project',
	},
	{
		id: 'CAN_UPLOAD_PROJECT_FILE',
		label: 'Upload Files',
		description: 'Upload files to projects.',
		icon: (
			<FolderPlus
				size={20}
				className='text-cyan-500'
			/>
		),
		category: 'Project',
	},
	// Task Management
	{
		id: 'CAN_CREATE_TASK',
		label: 'Create Tasks',
		description: 'Create new tasks within projects.',
		icon: (
			<CheckCircle2
				size={20}
				className='text-teal-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_VIEW_TASK',
		label: 'View Tasks',
		description: 'View task details and progress.',
		icon: (
			<Eye
				size={20}
				className='text-gray-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_EDIT_TASK',
		label: 'Edit Tasks',
		description: 'Modify task details and status.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_COMPLETE_TASK',
		label: 'Complete Tasks',
		description: 'Mark tasks as completed.',
		icon: (
			<CheckCircle2
				size={20}
				className='text-emerald-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_DELETE_TASK',
		label: 'Delete Tasks',
		description: 'Remove tasks from projects.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Task',
	},
	// Comment Management
	{
		id: 'CAN_CREATE_COMMENT',
		label: 'Create Comments',
		description: 'Add comments to tasks and projects.',
		icon: (
			<Eye
				size={20}
				className='text-gray-500'
			/>
		),
		category: 'Comment',
	},
	// Department Management
	{
		id: 'ASSIGN_LEAD_TO_DEPARTMENT',
		label: 'Assign Lead to Department',
		description: 'Assign team leads to departments.',
		icon: (
			<UserCog
				size={20}
				className='text-purple-500'
			/>
		),
		category: 'Department',
	},
	{
		id: 'CREATE_DEPARTMENT',
		label: 'Create Department',
		description: 'Create new organizational departments.',
		icon: (
			<Building2
				size={20}
				className='text-indigo-500'
			/>
		),
		category: 'Department',
	},
	{
		id: 'DELETE_DEPARTMENT',
		label: 'Delete Department',
		description: 'Remove departments from the organization.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Department',
	},
];

export const PERMISSION_CATEGORIES = [
	'User Management',
	'Role Management',
	'Organization',
	'Project',
	'Task',
	'Comment',
	'Department',
];
