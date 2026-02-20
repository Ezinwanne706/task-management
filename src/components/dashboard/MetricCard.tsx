'use client';

import React from 'react';
import Image from 'next/image';
import { motion, Variants } from 'framer-motion';
import ViewAllButton from './ViewAllButton';

interface MetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    showViewAll?: boolean;
    viewAllLink?: string;
    borderColor?: string;
    iconSrc: string;
    index?: number;
}

export default function MetricCard({
    title,
    value,
    subtitle,
    showViewAll = false,
    viewAllLink = '#',
    borderColor = 'border-[#EAECF0]',
    iconSrc,
    index = 0,
}: MetricCardProps) {
    const colorMatch = borderColor.match(/#([a-fA-F0-9]{6})/);
    const hexColor = colorMatch ? `#${colorMatch[1]}` : '#1D58D8';

    const getBgColor = (border: string) => {
        if (border.includes('#F8C117')) return 'bg-[#FFFBEB]';
        if (border.includes('#DC2626')) return 'bg-[#FEF2F2]';
        if (border.includes('#1D58D8')) return 'bg-[#EFF6FF]';
        if (border.includes('#22C556')) return 'bg-[#F0FDF4]';
        return 'bg-white';
    };

    const cardVariants: Variants = {
        hidden: {
            opacity: 0,
            y: 20,
            scale: 0.95,
        },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                duration: 0.4,
                ease: [0.25, 0.1, 0.25, 1],
                delay: index * 0.1,
            },
        },
        hover: {
            y: -4,
            scale: 1.02,
            boxShadow:
                '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
            borderColor: hexColor,
            transition: {
                duration: 0.2,
                ease: 'easeOut',
            },
        },
        tap: {
            scale: 0.98,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            transition: {
                duration: 0.1,
            },
        },
    };

    const iconVariants: Variants = {
        hidden: { scale: 0, rotate: -180 },
        visible: {
            scale: 1,
            rotate: 0,
            transition: {
                delay: 0.2 + index * 0.1,
                duration: 0.5,
                ease: [0.34, 1.56, 0.64, 1],
            },
        },
        hover: {
            scale: 1.1,
            rotate: 5,
            transition: {
                duration: 0.2,
                ease: 'easeOut',
            },
        },
    };

    const valueVariants: Variants = {
        hidden: { opacity: 0, scale: 0.5 },
        visible: {
            opacity: 1,
            scale: 1,
            transition: {
                delay: 0.3 + index * 0.1,
                duration: 0.4,
                ease: [0, 0.71, 0.2, 1.01],
            },
        },
    };

    return (
        <motion.div
            variants={cardVariants}
            initial='hidden'
            animate='visible'
            whileHover='hover'
            whileTap='tap'
            className={`flex flex-col justify-between p-4 sm:p-5 rounded-xl border-2 ${borderColor} ${getBgColor(borderColor)} h-full cursor-default`}
        >
            <div className='space-y-2'>
                <div className='flex items-center gap-2'>
                    <motion.div
                        variants={iconVariants}
                        className='relative w-5 h-5 shrink-0'
                    >
                        <Image
                            src={iconSrc}
                            alt={title}
                            fill
                            className='object-contain'
                        />
                    </motion.div>
                    <motion.h3
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + index * 0.1, duration: 0.3 }}
                        className='text-xs sm:text-sm font-semibold text-[#101828]'
                    >
                        {title}
                    </motion.h3>
                </div>
                {subtitle && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + index * 0.1, duration: 0.3 }}
                        className='text-[10px] sm:text-xs text-[#667085] font-medium leading-tight'
                    >
                        {subtitle}
                    </motion.p>
                )}
            </div>

            <motion.div
                className='mt-auto pt-3 sm:pt-4 space-y-1'
                initial='hidden'
                animate='visible'
            >
                <motion.div
                    variants={valueVariants}
                    className='text-2xl sm:text-3xl font-bold text-[#101828] tracking-tight'
                >
                    {value}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1, duration: 0.3 }}
                >
                    {showViewAll && (
                        <ViewAllButton
                            href={viewAllLink}
                            customColor={hexColor}
                        />
                    )}
                    {title === 'Tasks Completion' && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.45 + index * 0.1, duration: 0.3 }}
                            className='text-[9px] sm:text-[10px] font-bold mt-1'
                        >
                            <span className='text-[#22C556]'>156</span>{' '}
                            <span className='text-[#667085] font-medium'>
                                tasks completed
                            </span>
                        </motion.p>
                    )}
                </motion.div>
            </motion.div>
        </motion.div>
    );
}