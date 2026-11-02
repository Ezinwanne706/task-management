'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface ViewMoreButtonProps {
	href: string;
	label?: string;
	className?: string;
}

export default function ViewMoreButton({
	href,
	label = 'View More',
	className = '',
}: ViewMoreButtonProps) {
	return (
		<motion.div
			whileHover='hover'
			whileTap='tap'
			initial='initial'
			animate='animate'
			className='inline-block'
		>
			<Link
				href={href}
				className={`inline-flex items-center text-[13px] font-semibold text-[#1D58D8] ${className}`}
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
					strokeWidth={2.5}
					variants={{
						initial: { x: 0, opacity: 0.8 },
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
							scale: 1.3,
							transition: { duration: 0.1 },
						},
					}}
				>
					<path
						strokeLinecap='round'
						strokeLinejoin='round'
						d='M9 5l7 7-7 7'
					/>
				</motion.svg>
			</Link>
		</motion.div>
	);
}
