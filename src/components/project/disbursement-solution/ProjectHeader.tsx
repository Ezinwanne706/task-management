'use client';

import { useState, useEffect } from 'react';
import {
	ChevronDown,
	ChevronUp,
	MessageSquare,
	Bell,
	MoreHorizontal,
	CheckCircle2,
	Calendar,
	AlertCircle,
	User2,
	Flag,
} from 'lucide-react';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

export default function ProjectHeader() {
	const [isOpen, setIsOpen] = useState(true);
	const [animatedProgress, setAnimatedProgress] = useState(0);

	// Animate progress bar from 0 to 18% on mount
	useEffect(() => {
		const timer = setTimeout(() => {
			setAnimatedProgress(18);
		}, 100);
		return () => clearTimeout(timer);
	}, []);

	const scrollToComments = () => {
		const commentsSection = document.getElementById('comments-section');
		if (commentsSection) {
			commentsSection.scrollIntoView({ behavior: 'smooth' });
		}
	};

	return (
		<header
			className='p-6 sm:p-8 bg-white transition-all duration-300'
			suppressHydrationWarning={true}
		>
			{/* Top Bar */}
			<div
				className='flex justify-between items-center'
				suppressHydrationWarning={true}
			>
				<div
					className='flex items-center gap-4'
					suppressHydrationWarning={true}
				>
					<div
						className='bg-blue-600 p-2 rounded-xl text-white font-bold text-xl w-12 h-12 flex items-center justify-center shadow-sm'
						suppressHydrationWarning={true}
					>
						D
					</div>

					{/* FIXED: Button with hydration suppression - LINE 44-53 */}
					<HydrationSafeButton
						onClick={() => setIsOpen(!isOpen)}
						className='flex items-center gap-2 group'
					>
						<h1 className='text-2xl md:text-3xl font-bold text-gray-900'>
							Disbursement Solution
						</h1>
						{isOpen ? (
							<ChevronUp
								className='text-gray-400'
								size={24}
							/>
						) : (
							<ChevronDown
								className='text-gray-400'
								size={24}
							/>
						)}
					</HydrationSafeButton>
				</div>

				<div
					className='flex items-center gap-3'
					suppressHydrationWarning={true}
				>
					{/* FIXED: Comments button */}
					<HydrationSafeButton
						onClick={scrollToComments}
						className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors'
						aria-label='Scroll to comments'
					>
						<MessageSquare size={22} />
					</HydrationSafeButton>

					<div
						className='relative'
						suppressHydrationWarning={true}
					>
						{/* FIXED: Notification button */}
						<HydrationSafeButton
							className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors relative'
							aria-label='Notifications'
						>
							<Bell size={22} />
							<span
								className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold'
								suppressHydrationWarning={true}
							>
								9
							</span>
						</HydrationSafeButton>
					</div>

					{/* FIXED: More options button */}
					<HydrationSafeButton
						className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors'
						aria-label='More options'
					>
						<MoreHorizontal size={22} />
					</HydrationSafeButton>
				</div>
			</div>

			{/* Collapsible Content */}
			<div
				className={`transition-all duration-500 ease-in-out overflow-hidden ${
					isOpen ? 'max-h-[1000px] mt-10 opacity-100' : 'max-h-0 opacity-0'
				}`}
				suppressHydrationWarning={true}
			>
				{/* Details Row */}
				<div
					className='mb-10'
					suppressHydrationWarning={true}
				>
					<p
						className='text-[11px] font-bold text-gray-400 tracking-widest mb-6 uppercase'
						suppressHydrationWarning={true}
					>
						Details
					</p>
					<div
						className='flex flex-wrap gap-8 md:gap-16'
						suppressHydrationWarning={true}
					>
						{/* Status */}
						<div
							className='flex items-center gap-4'
							suppressHydrationWarning={true}
						>
							<div
								className='w-12 h-12 flex items-center justify-center bg-yellow-50/50 rounded-xl text-yellow-500'
								suppressHydrationWarning={true}
							>
								<CheckCircle2 size={24} />
							</div>
							<div
								className='flex flex-col gap-1'
								suppressHydrationWarning={true}
							>
								<p
									className='text-xs text-gray-400 font-medium'
									suppressHydrationWarning={true}
								>
									Status
								</p>
								<span
									className='w-fit text-[11px] px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-bold'
									suppressHydrationWarning={true}
								>
									In Progress
								</span>
							</div>
						</div>

						{/* Deadline */}
						<div
							className='flex items-center gap-4'
							suppressHydrationWarning={true}
						>
							<div
								className='w-12 h-12 flex items-center justify-center bg-purple-50/50 rounded-xl text-purple-500'
								suppressHydrationWarning={true}
							>
								<Calendar size={24} />
							</div>
							<div suppressHydrationWarning={true}>
								<p
									className='text-xs text-gray-400 font-medium'
									suppressHydrationWarning={true}
								>
									Deadline
								</p>
								<p
									className='text-sm font-bold text-gray-700'
									suppressHydrationWarning={true}
								>
									28 Oct, 2025
								</p>
							</div>
						</div>

						{/* Priority */}
						<div
							className='flex items-center gap-4'
							suppressHydrationWarning={true}
						>
							<div
								className='w-12 h-12 flex items-center justify-center bg-cyan-50/50 rounded-xl text-cyan-500'
								suppressHydrationWarning={true}
							>
								<AlertCircle size={24} />
							</div>
							<div suppressHydrationWarning={true}>
								<p
									className='text-xs text-gray-400 font-medium'
									suppressHydrationWarning={true}
								>
									Priority
								</p>
								<div
									className='flex items-center gap-1.5 px-3 py-1 border border-red-100 bg-red-50 rounded-full text-red-500 text-[11px] font-bold'
									suppressHydrationWarning={true}
								>
									<Flag
										size={12}
										fill='currentColor'
									/>
									High
								</div>
							</div>
						</div>

						{/* Created By */}
						<div
							className='flex items-center gap-4'
							suppressHydrationWarning={true}
						>
							<div
								className='w-12 h-12 flex items-center justify-center bg-pink-50/50 rounded-xl text-pink-500'
								suppressHydrationWarning={true}
							>
								<User2 size={24} />
							</div>
							<div suppressHydrationWarning={true}>
								<p
									className='text-xs text-gray-400 font-medium'
									suppressHydrationWarning={true}
								>
									Created By
								</p>
								<div
									className='flex items-center gap-2'
									suppressHydrationWarning={true}
								>
									<div
										className='w-6 h-6 rounded-full overflow-hidden bg-gray-100'
										suppressHydrationWarning={true}
									>
										<img
											src='https://i.pravatar.cc/100?u=chinedu'
											alt='avatar'
											className='w-full h-full object-cover'
											suppressHydrationWarning={true}
										/>
									</div>
									<p
										className='text-sm font-bold text-gray-700'
										suppressHydrationWarning={true}
									>
										Chinedum Odii
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Description */}
				<div
					className='mb-12'
					suppressHydrationWarning={true}
				>
					<p
						className='text-[11px] font-bold text-gray-400 tracking-widest mb-3 uppercase'
						suppressHydrationWarning={true}
					>
						Description
					</p>
					<p
						className='text-base text-gray-600 max-w-5xl leading-relaxed'
						suppressHydrationWarning={true}
					>
						This project focuses on designing and developing a streamlined
						platform that enables organizations to manage and automate fund
						disbursements efficiently.
					</p>
				</div>

				{/* Progress Section */}
				<div suppressHydrationWarning={true}>
					<div
						className='flex justify-between items-center mb-4'
						suppressHydrationWarning={true}
					>
						<h2
							className='text-[11px] font-bold text-gray-400 tracking-widest uppercase'
							suppressHydrationWarning={true}
						>
							Progress{' '}
							<span
								className='text-red-500 font-bold'
								suppressHydrationWarning={true}
							>
								(3/25)
							</span>
						</h2>
						<span
							className='text-sm font-black text-red-500'
							suppressHydrationWarning={true}
						>
							18%
						</span>
					</div>

					<div
						className='progress-bar-container w-full h-3 bg-gray-100 rounded-full mb-10'
						suppressHydrationWarning={true}
					>
						<div
							className='progress-bar-fill animate-striped-move'
							style={{
								width: `${animatedProgress}%`,
								backgroundColor: '#EF4444',
								backgroundImage:
									'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
								backgroundSize: '20px 20px',
							}}
							suppressHydrationWarning={true}
						/>
					</div>

					{/* Stat Cards */}
					<div
						className='grid grid-cols-1 md:grid-cols-3 gap-6'
						suppressHydrationWarning={true}
					>
						{[
							{ label: 'Completed Tasks', value: '03' },
							{ label: 'Ongoing Tasks', value: '10' },
							{ label: 'Due Soon', value: '05' },
						].map((stat, i) => (
							<div
								key={i}
								className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'
								suppressHydrationWarning={true}
							>
								<div
									className='flex items-center gap-4'
									suppressHydrationWarning={true}
								>
									<div
										className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'
										suppressHydrationWarning={true}
									>
										<CheckCircle2 size={25} />
									</div>
									<span
										className='text-sm font-bold text-gray-600'
										suppressHydrationWarning={true}
									>
										{stat.label}
									</span>
								</div>
								<span
									className='text-3xl font-black text-gray-900'
									suppressHydrationWarning={true}
								>
									{stat.value}
								</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</header>
	);
}
