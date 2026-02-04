 //'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import { MoreVertical, Clock, Calendar, ChevronDown,  Flag} from 'lucide-react';


interface Task {
	id: number;
	title: string;
	priority: 'High' | 'Mid' | 'Low';
	status: 'To-do' | 'In Progress' | 'Completed';
	dueDate: string; // ISO string: "yyyy-MM-dd"
	// flagged?: boolean;
}

interface TasksSectionProps {
	variant?: 'empty' | 'populated';
	onCreateTask?: () => void;
}

const priorityStyles = {
	High: 'bg-red-50 text-red-600 border border-red-200',
	Mid: 'bg-yellow-50 text-yellow-600 border border-yellow-200',
	Low: 'bg-green-50 text-green-600 border border-green-200',
};

const statusStyles = {
	'To-do': 'text-gray-600',
	'In Progress': 'text-blue-600',
	Completed: 'text-green-600',
};

// Helper functions to replace date-fns
const formatDate = (date: Date, formatStr: string): string => {
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
	
	const day = date.getDate();
	const month = date.getMonth();
	const year = date.getFullYear();
	
	if (formatStr === 'MMM dd') return `${months[month]} ${day}`;
	if (formatStr === 'MMM d') return `${months[month]} ${day}`;
	if (formatStr === 'MMMM yyyy') return `${fullMonths[month]} ${year}`;
	if (formatStr === 'yyyy-MM-dd') {
		const mm = String(month + 1).padStart(2, '0');
		const dd = String(day).padStart(2, '0');
		return `${year}-${mm}-${dd}`;
	}
	if (formatStr === 'dd/MM/yyyy') {
		const mm = String(month + 1).padStart(2, '0');
		const dd = String(day).padStart(2, '0');
		return `${dd}/${mm}/${year}`;
	}
	return date.toDateString();
};

const parseISO = (dateStr: string): Date => new Date(dateStr);

const isToday = (date: Date): boolean => {
	const today = new Date();
	return date.getDate() === today.getDate() &&
		date.getMonth() === today.getMonth() &&
		date.getFullYear() === today.getFullYear();
};

const isTomorrow = (date: Date): boolean => {
	const tomorrow = new Date();
	tomorrow.setDate(tomorrow.getDate() + 1);
	return date.getDate() === tomorrow.getDate() &&
		date.getMonth() === tomorrow.getMonth() &&
		date.getFullYear() === tomorrow.getFullYear();
};

const isSameDay = (date1: Date, date2: Date): boolean => {
	return date1.getDate() === date2.getDate() &&
		date1.getMonth() === date2.getMonth() &&
		date1.getFullYear() === date2.getFullYear();
};

const startOfWeek = (date: Date): Date => {
	const d = new Date(date);
	const day = d.getDay();
	d.setDate(d.getDate() - day);
	d.setHours(0, 0, 0, 0);
	return d;
};

const endOfWeek = (date: Date): Date => {
	const d = new Date(date);
	const day = d.getDay();
	d.setDate(d.getDate() + (6 - day));
	d.setHours(23, 59, 59, 999);
	return d;
};

const isWithinInterval = (date: Date, interval: { start: Date; end: Date }): boolean => {
	return date >= interval.start && date <= interval.end;
};

// --- Calendar Dropdown Component ---
const CalendarDropdown = ({
	isOpen,
	onClose,
	onSelectDate,
	onSelectWeek,
}: {
	isOpen: boolean;
	onClose: () => void;
	onSelectDate: (date: Date) => void;
	onSelectWeek: () => void;
}) => {
	const [currentDate, setCurrentDate] = useState(new Date());
	const calendarRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				calendarRef.current &&
				!calendarRef.current.contains(event.target as Node)
			) {
				onClose();
			}
		};
		if (isOpen) document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const year = currentDate.getFullYear();
	const month = currentDate.getMonth();
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const startingDay = new Date(year, month, 1).getDay();
	const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

	const days = [];
	for (let i = 0; i < startingDay; i++) days.push(null);
	for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));

	return (
		<div
			ref={calendarRef}
			className='absolute top-full right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-200 z-50 p-4'
		>
			<div className='flex items-center justify-between mb-4'>
				<button
					onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
					className='p-1.5 hover:bg-gray-100 rounded-lg'
				>
					<ChevronDown className='w-4 h-4 rotate-90' />
				</button>
				<span className='font-semibold text-gray-900'>
					{formatDate(currentDate, 'MMMM yyyy')}
				</span>
				<button
					onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
					className='p-1.5 hover:bg-gray-100 rounded-lg'
				>
					<ChevronDown className='w-4 h-4 -rotate-90' />
				</button>
			</div>

			<div className='grid grid-cols-7 gap-1 mb-2'>
				{weekdays.map((day) => (
					<div
						key={day}
						className='text-center text-xs font-medium text-gray-400 py-1'
					>
						{day}
					</div>
				))}
			</div>

			<div className='grid grid-cols-7 gap-1'>
				{days.map((date, index) => (
					<button
						key={index}
						onClick={() => date && onSelectDate(date)}
						className={`h-8 flex items-center justify-center text-sm rounded-lg transition-colors ${
							!date ? 'invisible' : 'hover:bg-blue-50 hover:text-blue-600'
						} ${
							date && isToday(date)
								? 'border border-blue-500 text-blue-600'
								: 'text-gray-900'
						}`}
					>
						{date?.getDate()}
					</button>
				))}
			</div>

			<div className='mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2'>
				<button
					onClick={onSelectWeek}
					className='px-3 py-2 text-xs text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100'
				>
					This Week
				</button>
				<button
					onClick={() => onSelectDate(new Date())}
					className='px-3 py-2 text-xs text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100'
				>
					Today
				</button>
			</div>
		</div>
	);
};

// --- Main Section Component ---
export default function TasksSection({
	variant = 'populated',
	onCreateTask = () => {},
}: TasksSectionProps) {
	const [filterMode, setFilterMode] = useState<'week' | 'date'>('week');
	const [selectedDate, setSelectedDate] = useState<Date>(new Date());
	const [calendarOpen, setCalendarOpen] = useState(false);

	const [tasks, setTasks] = useState<Task[]>([
		{
			id: 1,
			title: 'Review Q4 Performance Reports',
			priority: 'High',
			status: 'Completed',
			dueDate: formatDate(new Date(), 'yyyy-MM-dd'),
			// flagged: false,
		},
		{
			id: 2,
			title: 'Team Leads Sync Meeting Prep',
			priority: 'Mid',
			status: 'Completed',
			dueDate: formatDate(new Date(Date.now() + 86400000), 'yyyy-MM-dd'),
			// flagged: false,
		},
		{
			id: 3,
			title: 'Budget Planning for 2026',
			priority: 'High',
			status: 'In Progress',
			dueDate: '2026-01-10',
			// flagged: true,
		},
		{
			id: 4,
			title: 'Code Review: Feature Branch',
			priority: 'Mid',
			status: 'To-do',
			dueDate: '2026-01-10',
			// flagged: false,
		},
		{
			id: 5,
			title: 'Update Team Documentation',
			priority: 'Low',
			status: 'To-do',
			dueDate: '2026-01-12',
			// flagged: false,
		},
	]);

	const filteredTasks = useMemo(() => {
		const start = startOfWeek(new Date());
		const end = endOfWeek(new Date());

		return tasks.filter((task) => {
			const taskDate = parseISO(task.dueDate);
			if (filterMode === 'week')
				return isWithinInterval(taskDate, { start, end });
			return isSameDay(taskDate, selectedDate);
		});
	}, [tasks, filterMode, selectedDate]);

	const getDueDateLabel = (isoStr: string) => {
		const date = parseISO(isoStr);
		if (isToday(date)) return 'Today';
		if (isTomorrow(date)) return 'Tomorrow';
		return formatDate(date, 'dd/MM/yyyy');
	};

	const toggleTaskStatus = (taskId: number) => {
		setTasks(
			tasks.map((t) =>
				t.id === taskId
					? { ...t, status: t.status === 'Completed' ? 'To-do' : 'Completed' }
					: t
			)
		);
	};

	// 1. EMPTY STATE
	if (variant === 'empty') {
		return (
			<div>
				<div>
					<h2 className='text-lg font-semibold text-gray-900 mb-4'>My Tasks</h2>
				</div>
				<div className='text-center py-12'>
					<Image
						src='/not-found.svg'
						alt='No Tasks'
						width={120}
						height={120}
						className='mx-auto mb-6'
					/>
					<h3 className='text-xl font-semibold text-gray-900 mb-2'>
						You don't have any tasks yet
					</h3>
					<p className='text-gray-600 mb-6 max-w-md mx-auto'>
						Your tasks will appear here once you create them
					</p>
					<button
						onClick={onCreateTask}
						className='px-4 py-3 bg-gray-950 text-white rounded-lg font-medium inline-flex items-center gap-2'
					>
						<svg
							className='w-5 h-5'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'
						>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth='2'
								d='M12 4v16m8-8H4'
							/>
						</svg>
						Create New Task
					</button>
				</div>
			</div>
		);
	}

	// 2. POPULATED STATE
	return (
		<div className='bg-white rounded-2xl shadow-sm border border-gray-200'>
			{/* Header */}
			<div className='px-8 py-6 border-b border-gray-100 flex items-center justify-between'>
				<h2 className='text-2xl font-semibold text-gray-900'>My Tasks</h2>
				<div className='relative'>
					<button
						onClick={() => setCalendarOpen(!calendarOpen)}
						className='px-4 py-2.5 bg-white text-gray-600 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 flex items-center gap-2.5 text-sm font-normal shadow-sm transition-all'
					>
						<Calendar className='w-4 h-4 text-gray-500' />
						<span className='text-gray-700'>
							{filterMode === 'week'
								? 'This week'
								: formatDate(selectedDate, 'MMM dd')}
						</span>
						<ChevronDown
							className={`w-4 h-4 text-gray-500 transition-transform ${
								calendarOpen ? 'rotate-180' : ''
							}`}
						/>
					</button>
					<CalendarDropdown
						isOpen={calendarOpen}
						onClose={() => setCalendarOpen(false)}
						onSelectWeek={() => {
							setFilterMode('week');
							setCalendarOpen(false);
						}}
						onSelectDate={(date) => {
							setSelectedDate(date);
							setFilterMode('date');
							setCalendarOpen(false);
						}}
					/>
				</div>
			</div>

			{/* Task List */}
			<div className='divide-y divide-gray-100'>
				{filteredTasks.length > 0 ? (
					filteredTasks.map((task) => (
						<div
							key={task.id}
							className='px-8 py-6 hover:bg-gray-50/50 transition-colors group'
						>
							<div className='flex items-center justify-between gap-8'>
								{/* Left: Task Info */}
								<div className='flex-1 min-w-0'>
									<h3 className='text-[17px] text-gray-900 font-normal mb-3 leading-snug'>
										{task.title}
									</h3>
									<span
										className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${
											priorityStyles[task.priority]
										}`}
									>
										<Flag className='w-3 h-3 mr-1' />
										{task.priority}
									</span>
								</div>

								{/* Right: Due Date, Status, Menu */}
								<div className='flex items-center gap-8 shrink-0'>
									<div className='flex items-center gap-2 min-w-[110px]'>
										<Clock className='w-4 h-4 text-gray-400' />
										<span
											className={`text-[15px] ${
												getDueDateLabel(task.dueDate) === 'Today'
													? 'text-red-500 font-medium'
													: getDueDateLabel(task.dueDate) === 'Tomorrow'
													? 'text-orange-500 font-normal'
													: 'text-gray-600 font-normal'
											}`}
										>
											{getDueDateLabel(task.dueDate)}
										</span>
									</div>
									<span
										className={`text-[15px] font-normal min-w-[100px] text-right ${
											statusStyles[task.status]
										}`}
									>
										{task.status}
									</span>
									<button className='p-1 rounded-lg hover:bg-gray-200/60 opacity-0 group-hover:opacity-100 transition-all'>
										<MoreVertical className='w-5 h-5 text-gray-400' />
									</button>
								</div>
							</div>
						</div>
					))
				) : (
					<div className='py-20 text-center text-gray-400 text-sm'>
						No tasks found for this selection.
					</div>
				)}
			</div>
		</div>
	);
}