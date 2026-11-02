'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

interface CalendarProps {
	variant: 'header' | 'button';
	label: string;
	value?: Date;
	onChange?: (date: Date) => void;
}

export default function Calendar({
	variant,
	label,
	value,
	onChange,
}: CalendarProps) {
	const [isOpen, setIsOpen] = useState(false);
	const buttonRef = useRef<HTMLDivElement>(null);
	const [dropdownPosition, setDropdownPosition] = useState<'left' | 'right'>(
		'right',
	);

	// FIXED: Check available space and adjust dropdown position
	useEffect(() => {
		if (isOpen && buttonRef.current) {
			const buttonRect = buttonRef.current.getBoundingClientRect();
			const viewportWidth = window.innerWidth;
			const dropdownWidth = 280; // w-[280px]

			// Check if there's enough space on the right
			const spaceOnRight = viewportWidth - buttonRect.right;

			if (spaceOnRight < dropdownWidth) {
				// Not enough space on right, position from left
				setDropdownPosition('left');
			} else {
				setDropdownPosition('right');
			}
		}
	}, [isOpen]);

	// Static demo data (can be replaced with real calendar logic later)
	const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
	const monthName = 'February 2026';
	const days = Array.from({ length: 28 }, (_, i) => i + 1);

	if (variant === 'header') {
		return (
			<div className='flex items-center gap-3'>
				<div className='rounded-lg flex items-center justify-center shrink-0'>
					<Image
						src='/Calendar13.svg'
						width={24}
						height={24}
						alt=''
						className='object-contain'
					/>
				</div>
				<h2 className='font-semibold text-[20px] sm:text-[24px] text-[#101828]'>
					{label}
				</h2>
			</div>
		);
	}

	return (
		<div
			className='relative'
			ref={buttonRef}
		>
			<button
				suppressHydrationWarning
				onClick={() => setIsOpen(!isOpen)}
				className='flex items-center gap-2 px-3 py-2 border border-[#EAECF0] rounded-lg bg-white text-[13px] font-medium text-[#344054] hover:bg-gray-50 shadow-sm transition-all w-full sm:w-auto justify-between sm:justify-start'
			>
				<div className='relative w-4 h-4'>
					<Image
						src='/Calendar (1).svg'
						alt='calendar'
						fill
					/>
				</div>

				<span className='flex-1 sm:flex-none text-left'>{label}</span>

				<span
					className={`text-[10px] text-[#667085] transition-transform ${
						isOpen ? 'rotate-180' : ''
					}`}
				>
					▼
				</span>
			</button>

			{/* Animated Dropdown - FIXED: Responsive positioning */}
			<AnimatePresence>
				{isOpen && (
					<motion.div
						initial={{ opacity: 0, scale: 0.95, y: -8 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.95, y: -8 }}
						transition={{ duration: 0.2, ease: 'easeOut' }}
						// FIXED: Dynamic positioning based on available space
						className={`absolute top-full mt-2 z-[100] w-[280px] bg-white border border-[#EAECF0] rounded-xl shadow-xl p-4
                            ${dropdownPosition === 'right' ? 'right-0' : 'left-0'}
                            sm:right-0 sm:left-auto`} // On sm and up, always align right
						style={{
							// On mobile, ensure it stays within viewport
							maxWidth: 'calc(100vw - 32px)',
						}}
					>
						{/* Header */}
						<div className='flex justify-between items-center mb-4'>
							<span className='text-[14px] font-bold text-[#101828]'>
								{monthName}
							</span>
							<div className='flex gap-2'>
								<button
									suppressHydrationWarning
									className='p-1 hover:bg-gray-100 rounded'
								>
									{'<'}
								</button>
								<button
									suppressHydrationWarning
									className='p-1 hover:bg-gray-100 rounded'
								>
									{'>'}
								</button>
							</div>
						</div>

						{/* Weekdays */}
						<div className='grid grid-cols-7 mb-2'>
							{daysOfWeek.map((day) => (
								<div
									key={day}
									className='text-center text-[11px] font-semibold text-[#667085] py-1'
								>
									{day}
								</div>
							))}
						</div>

						{/* Days */}
						<div className='grid grid-cols-7 gap-1'>
							{days.map((day) => (
								<button
									suppressHydrationWarning
									key={day}
									onClick={() => {
										const selectedDate = new Date(2026, 1, day);
										onChange?.(selectedDate);
										setIsOpen(false);
									}}
									className={`py-2 text-[12px] rounded-md transition-colors
                                        ${
																					value?.getDate() === day
																						? 'bg-[#1D58D8] text-white font-bold'
																						: 'text-[#344054] hover:bg-[#F2F4F7]'
																				}`}
								>
									{day}
								</button>
							))}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
