// components/project/projectCard.tsx
import {
	MoreHorizontal,
	Calendar,
	Bell,
	Flag,
	ClipboardList,
} from 'lucide-react';
import Image from 'next/image';

interface ProjectCardProps {
	title: string;
	priority: 'High' | 'Mid' | 'Low';
	progress: number;
	tasks: string;
	notifications: number;
	dueDate: string;
}

const ProjectCard = ({
	title,
	priority,
	progress,
	tasks,
	notifications,
	dueDate,
}: ProjectCardProps) => {
	const getPriorityStyles = (p: string) => {
		switch (p) {
			case 'High':
				return 'bg-red-50 text-red-600 border-red-100';
			case 'Mid':
				return 'bg-orange-50 text-orange-500 border-orange-100';
			default:
				return 'bg-green-50 text-green-600 border-green-100';
		}
	};

	// Progress colors
	const getProgressColors = (p: number) => {
		if (p >= 90) return { bar: 'bg-emerald-500', text: 'text-emerald-500' };
		if (p >= 30) return { bar: 'bg-amber-500', text: 'text-amber-500' };
		return { bar: 'bg-red-500', text: 'text-red-500' };
	};

	const { bar, text } = getProgressColors(progress);

	// Refined stripe pattern for Figma look
	const stripeStyle = {
		backgroundImage: `linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.2) 25%,
      transparent 25%,
      transparent 50%,
      rgba(255, 255, 255, 0.2) 50%,
      rgba(255, 255, 255, 0.2) 75%,
      transparent 75%,
      transparent
    )`,
		backgroundSize: '10px 10px',
	};

	return (
		<div className='bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all'>
			{/* Priority & More */}
			<div className='flex justify-between items-start mb-4'>
				<span
					className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPriorityStyles(
						priority
					)}`}
				>
					<Flag
						size={10}
						fill='currentColor'
					/>{' '}
					{priority}
				</span>
				<button className='text-gray-300 hover:text-gray-500'>
					<MoreHorizontal size={20} />
				</button>
			</div>

			{/* Title & Icon */}
			<div className='flex items-center gap-2 mb-6'>
				<div className='flex-shrink-0'>
					<Image
						src='/folder.svg'
						alt='Folder'
						width={22}
						height={22}
					/>
				</div>
				<h3 className='font-normal text-gray-900 text-sm truncate leading-tight'>
					{title}
				</h3>
			</div>

			{/* Stats */}
			<div className='flex justify-between items-center mb-2'>
				<div
					className={`flex items-center gap-1.5 text-xs font-bold ${
						progress > 0 ? text : 'text-gray-400'
					}`}
				>
					<ClipboardList
						size={14}
						className='text-gray-300'
					/>{' '}
					{tasks}
				</div>
				<div className='relative flex items-center gap-1.5 text-xs font-bold text-gray-800'>
					<div className='relative'>
						<Bell
							size={14}
							className='text-gray-300'
						/>
						{notifications > 0 && (
							<div className='absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-white' />
						)}
					</div>
					{notifications}
				</div>
			</div>

			{/* Striped Progress Bar */}
			<div className='flex items-center gap-2 mb-6'>
				<div className='flex-1 bg-gray-50 rounded-full h-1.5 overflow-hidden'>
					<div
						className={`h-full rounded-full ${bar} transition-all duration-500`}
						style={{ width: `${progress}%`, ...stripeStyle }}
					/>
				</div>
				<span
					className={`text-[10px] font-bold min-w-[24px] text-right ${text}`}
				>
					{progress}%
				</span>
			</div>

			{/* Footer: Avatars & Date */}
			<div className='flex justify-between items-center pt-2 border-t border-gray-50'>
				<div className='flex -space-x-2'>
					{[1, 2, 3].map((i) => (
						<div
							key={i}
							className='w-7 h-7 rounded-full border-2 border-white bg-gray-100 overflow-hidden'
						>
							<img
								src={`https://i.pravatar.cc/100?u=${i + title}`}
								alt='user'
								className='w-full h-full object-cover'
							/>
						</div>
					))}
					<div className='w-7 h-7 rounded-full border-2 border-white bg-blue-50 flex items-center justify-center text-[10px] font-bold text-blue-600'>
						+5
					</div>
				</div>
				<div
					className={`flex items-center gap-1 text-[10px] font-bold ${
						dueDate === 'Tomorrow' ? 'text-red-500' : 'text-gray-400'
					}`}
				>
					<Calendar size={12} />
					{dueDate}
				</div>
			</div>
		</div>
	);
};

export default ProjectCard;
