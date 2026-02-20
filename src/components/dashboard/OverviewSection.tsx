'use client';

import React, { useState, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import Card from './Card';
import MetricCard from './MetricCard';
import Calendar from '../ui/Calendar';

export default function OverviewSection() {
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Local state for metric values
    const [metrics, setMetrics] = useState({
        dueToday: 8,
        overdue: 8,
        inProgress: 21,
        completion: 89,
    });

    // Logic to simulate data fetching when date changes
    useEffect(() => {
        const factor = selectedDate.getDate();
        setMetrics({
            dueToday: Math.max(1, (factor % 10) + 2),
            overdue: Math.max(0, factor % 5),
            inProgress: 15 + (factor % 15),
            completion: 70 + (factor % 30),
        });
    }, [selectedDate]);

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2,
            },
        },
    };

    const headerVariants: Variants = {
        hidden: { opacity: 0, y: -20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.5,
                ease: [0.25, 0.1, 0.25, 1],
            },
        },
    };

    return (
        <motion.div
            initial='hidden'
            animate='visible'
            variants={containerVariants}
        >
            <Card
                width='w-full max-w-[1350px]'
                padding='p-4 md:p-6'
                borderRadius='rounded-[16px]'
                className='bg-white border border-[#EAECF0] shadow-sm flex flex-col gap-6 mx-auto'
            >
                <motion.div
                    variants={headerVariants}
                    className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'
                >
                    <h2 className='text-lg md:text-[20px] font-bold text-[#101828]'>
                        Overview
                    </h2>

                    <Calendar
                        variant='button'
                        label='This week'
                        onChange={setSelectedDate}
                    />
                </motion.div>

                {/* FIXED: Changed from grid-cols-1 to grid-cols-2 on mobile */}
                {/* First row - 4 cards: On mobile, shows 2 cards per row */}
                <motion.div
                    variants={containerVariants}
                    className='grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5'
                >
                    <MetricCard
                        title='Tasks Due Today'
                        value={metrics.dueToday.toString().padStart(2, '0')}
                        subtitle='Across 9 ongoing Projects'
                        iconSrc='/Clock -circle.svg'
                        borderColor='border-[#F8C117]'
                        showViewAll
                        index={0}
                    />
                    <MetricCard
                        title='Overdue Tasks'
                        value={metrics.overdue.toString().padStart(2, '0')}
                        subtitle='Immediate attention needed'
                        iconSrc='/Danger Triangle.svg'
                        borderColor='border-[#DC2626]'
                        showViewAll
                        index={1}
                    />
                    <MetricCard
                        title='Tasks In Progress'
                        value={metrics.inProgress.toString()}
                        subtitle='Across 14 ongoing Projects'
                        iconSrc='/Calendar13.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        index={2}
                    />
                    <MetricCard
                        title='Tasks Completion'
                        value={`${metrics.completion}%`}
                        subtitle='This month across teams'
                        iconSrc='/Calendar Mark-3.svg'
                        borderColor='border-[#22C556]'
                        index={3}
                    />
                </motion.div>

                {/* FIXED: Second row - 3 cards: On mobile, shows 2 cards then 1 card centered */}
                <motion.div
                    variants={containerVariants}
                    className='grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'
                >
                    <MetricCard
                        title='Team Leads'
                        value='21'
                        subtitle='Across all departments'
                        iconSrc='/Calendar13.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        index={4}
                    />
                    <MetricCard
                        title='Total Workforce'
                        value='110'
                        subtitle='87 Staff, 23 Interns'
                        iconSrc='/Calendar Mark3.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        index={5}
                    />
                    <MetricCard
                        title='Active Projects'
                        value='32'
                        subtitle='Cross departmental'
                        iconSrc='/Calendar Mark-3.svg'
                        borderColor='border-[#22C556]'
                        showViewAll
                        index={6}
                    />
                </motion.div>
            </Card>
        </motion.div>
    );
}