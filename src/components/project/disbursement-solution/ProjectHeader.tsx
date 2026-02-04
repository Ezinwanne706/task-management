'use client';

import { useState } from 'react';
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
} from 'lucide-react';
import Image from 'next/image';

export default function ProjectHeader() {
	const [isOpen, setIsOpen] = useState(true);

	return (
		<header className='p-8 bg-white border-b border-gray-100 transition-all duration-300'>
			{/* Top Bar: Always Visible */}
			<div className='flex justify-between items-center'>
				<div className='flex items-center gap-3'>
					<div className='bg-blue-600 p-2 rounded-lg text-white font-bold text-xl w-10 h-10 flex items-center justify-center'>
						D
					</div>
					<button
						onClick={() => setIsOpen(!isOpen)}
						className='flex items-center gap-2 group'
					>
						<h1 className='text-2xl font-normal text-gray-900 transition-colors'>
							Disbursement Solution
						</h1>
						{isOpen ? (
							<ChevronUp
								className='text-gray-400 transition-colors'
								size={24}
							/>
						) : (
							<ChevronDown
								className='text-gray-400 transition-colors'
								size={24}
							/>
						)}
					</button>
				</div>

				<div className='flex items-center gap-4'>
					<button className='p-2 text-gray-400 hover:bg-gray-50 rounded-full border border-gray-100'>
						<MessageSquare size={20} />
					</button>
					<div className='relative'>
						<button className='p-2 text-gray-400 hover:bg-gray-50 rounded-full border border-gray-100'>
							<Bell size={20} />
						</button>
						<span className='absolute top-0 right-0 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white'>
							9
						</span>
					</div>
					<button className='p-2 text-gray-400 hover:bg-gray-50 rounded-full'>
						<MoreHorizontal size={20} />
					</button>
				</div>
			</div>

			{/* Collapsible Content */}
			<div
				className={`transition-all duration-500 ease-in-out overflow-hidden ${
					isOpen ? 'max-h-[1000px] mt-8 opacity-100' : 'max-h-0 opacity-0'
				}`}
			>
				{/* Details Row */}
				<div className='mb-10'>
					<p className='text-[10px] font-bold text-gray-400 tracking-widest mb-4'>
						DETAILS
					</p>
					<div className='flex flex-wrap gap-12'>
						<div className='flex items-center gap-3'>
							<div className='p-2 bg-yellow-50 rounded-lg text-yellow-600'>
								<CheckCircle2 size={20} />
							</div>
							<div>
								<p className='text-xs text-gray-500'>Status</p>
								<span className='text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-semibold'>
									In Progress
								</span>
							</div>
						</div>

						<div className='flex items-center gap-3'>
							<div className='p-2 bg-purple-50 rounded-lg text-purple-600'>
								<Calendar size={20} />
							</div>
							<div>
								<p className='text-xs text-gray-500'>Deadline</p>
								<p className='text-sm font-semibold text-gray-700'>
									28 Oct, 2025
								</p>
							</div>
						</div>

						<div className='flex items-center gap-3'>
							<div className='p-2 bg-cyan-50 rounded-lg text-cyan-600'>
								<AlertCircle size={20} />
							</div>
							<div>
								<p className='text-xs text-gray-500'>Priority</p>
								<Image
									src='/Progress Tags.svg'
									alt='Priority High'
									width={42}
									height={42}
								/>
							</div>
						</div>

						<div className='flex items-center gap-3'>
							<div className='p-2 bg-pink-50 rounded-lg text-pink-600'>
								<User2 size={20} />
							</div>
							<div>
								<p className='text-xs text-gray-500'>Created By</p>
								<div className='flex items-center gap-1'>
									<div className='w-5 h-5 rounded-full bg-gray-200 overflow-hidden'>
										<img
											src='https://i.pravatar.cc/100?u=chinedu'
											alt='avatar'
										/>
									</div>
									<p className='text-sm font-semibold text-gray-700'>
										Chinedum Odii
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Description Section */}
				<div className='mb-10'>
					<p className='text-[10px] font-bold text-gray-400 tracking-widest mb-2'>
						DESCRIPTION
					</p>
					<p className='text-sm text-gray-600 max-w-4xl leading-relaxed'>
						This project focuses on designing and developing a streamlined
						platform that enables organizations to manage and automate fund
						disbursements efficiently.
					</p>
				</div>

				{/* Progress Section */}
				<div>
					<div className='flex justify-between items-center mb-4'>
						<h2 className='text-[10px] font-bold text-gray-400 tracking-widest uppercase'>
							Progress <span className='text-red-500'>(3/25)</span>
						</h2>
						<span className='text-sm font-bold text-red-500'>18%</span>
					</div>

					<div className='w-full h-3 bg-gray-50 rounded-full mb-8 overflow-hidden'>
						<div
							className='h-full rounded-full transition-all duration-1000'
							style={{
								width: '18%',
								background:
									'repeating-linear-gradient(45deg, #ef4444, #ef4444 10px, #dc2626 10px, #dc2626 20px)',
							}}
						></div>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
						{[
							{
								label: 'Completed Tasks',
								value: '03',
								icon: <CheckCircle2 size={16} />,
							},
							{
								label: 'Ongoing Tasks',
								value: '10',
								icon: <CheckCircle2 size={16} />,
							},
							{
								label: 'Due Soon',
								value: '05',
								icon: <CheckCircle2 size={16} />,
							},
						].map((stat, i) => (
							<div
								key={i}
								className='flex items-center justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-2xl'
							>
								<div className='flex items-center gap-3'>
									<div className='text-yellow-500'>{stat.icon}</div>
									<span className='text-sm font-medium text-gray-700'>
										{stat.label}
									</span>
								</div>
								<span className='text-xl font-bold text-gray-900'>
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
