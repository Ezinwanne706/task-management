'use client';

import React, { useState, useEffect } from 'react';
import Card from './Card';
import MetricCard from './MetricCard';
import Calendar from '../ui/Calendar';

export default function OverviewSection() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Local state for metric values so they can change
  const [metrics, setMetrics] = useState({
    dueToday: 8,
    overdue: 8,
    inProgress: 21,
    completion: 89
  });

  // Logic to simulate data fetching when date changes
  useEffect(() => {
    // Generate slight variations based on the day of the month
    const factor = selectedDate.getDate();
    setMetrics({
      dueToday: Math.max(1, (factor % 10) + 2),
      overdue: Math.max(0, (factor % 5)),
      inProgress: 15 + (factor % 15),
      completion: 70 + (factor % 30)
    });
  }, [selectedDate]);

  return (
    <Card
      width='w-full max-w-[1350px]'
      padding='p-4 md:p-6'
      borderRadius='rounded-[16px]'
      className='bg-white border border-[#EAECF0] shadow-sm flex flex-col gap-6 mx-auto'
    >
      <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
        <h2 className='text-lg md:text-[20px] font-bold text-[#101828]'>
          Overview
        </h2>

        <Calendar
          variant='button'
          label='This week'
          onDateSelect={setSelectedDate}
        />
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5'>
        <MetricCard
          title='Tasks Due Today'
          value={metrics.dueToday.toString().padStart(2, '0')}
          subtitle='Across 9 ongoing Projects'
          iconSrc='/Clock -circle.svg'
          borderColor='border-[#F8C117]'
          showViewAll
        />
        <MetricCard
          title='Overdue Tasks'
          value={metrics.overdue.toString().padStart(2, '0')}
          subtitle='Immediate attention needed'
          iconSrc='/Danger Triangle.svg'
          borderColor='border-[#DC2626]'
          showViewAll
        />
        <MetricCard
          title='Tasks In Progress'
          value={metrics.inProgress.toString()}
          subtitle='Across 14 ongoing Projects'
          iconSrc='/Calendar-blue.svg'
          borderColor='border-[#1D58D8]'
          showViewAll
        />
        <MetricCard
          title='Tasks Completion'
          value={`${metrics.completion}%`}
          subtitle='This month across teams'
          iconSrc='/Calendar Mark.svg'
          borderColor='border-[#22C556]'
        />
      </div>

      {/* Row 2 stats could also be linked to metrics if needed */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'>
        <MetricCard
          title='Team Leads'
          value='21'
          subtitle='Across all departments'
          iconSrc='/Calendar-blue.svg'
          borderColor='border-[#1D58D8]'
          showViewAll
        />
        <MetricCard
          title='Total Workforce'
          value='110'
          subtitle='87 Staff, 23 Interns'
          iconSrc='/Calendar Mark3.svg'
          borderColor='border-[#1D58D8]'
          showViewAll
        />
        <MetricCard
          title='Active Projects'
          value='32'
          subtitle='Cross departmental'
          iconSrc='/Calendar Mark.svg'
          borderColor='border-[#22C556]'
          showViewAll
        />
      </div>
    </Card>
  );
}