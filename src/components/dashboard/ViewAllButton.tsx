'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface ViewAllButtonProps {
	href: string;
	label?: string;
	customColor?: string; // Optional: can be passed from MetricCard
}

export default function ViewAllButton({
	href,
	label = 'View All',
	customColor = '#1D58D8',
}: ViewAllButtonProps) {
	return (
		<motion.div
			whileHover='hover'
			whileTap='tap'
			initial='initial'
			animate='animate'
		>
			<Link
				href={href}
				style={{ color: customColor }}
				className='inline-flex items-center text-[13px] font-bold transition-opacity'
			>
				<motion.span
					variants={{
						initial: { x: 0 },
						hover: {
							x: -2,
							transition: { duration: 0.2 },
						},
					}}
				>
					{label}
				</motion.span>

				<motion.svg
					className='w-3.5 h-3.5 ml-1'
					fill='none'
					stroke='currentColor'
					viewBox='0 0 24 24'
					style={{ stroke: customColor }}
					variants={{
						initial: { x: 0, opacity: 0.7 },
						hover: {
							x: 4,
							opacity: 1,
							transition: {
								duration: 0.2,
								repeat: Infinity,
								repeatType: 'reverse',
								repeatDelay: 0.5,
							},
						},
						tap: {
							x: 6,
							scale: 1.2,
							transition: { duration: 0.1 },
						},
					}}
				>
					<path
						strokeLinecap='round'
						strokeLinejoin='round'
						strokeWidth={3}
						d='M9 5l7 7-7 7'
					/>
				</motion.svg>
			</Link>
		</motion.div>
	);
}
