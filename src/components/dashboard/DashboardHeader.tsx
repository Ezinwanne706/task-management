// import React from 'react';

// interface DashboardHeaderProps {
// 	title?: string;
// 	subtitle?: string;
// }

// export default function DashboardHeader({
// 	title = 'Executive Dashboard',
// 	subtitle = 'Organization-wide overview and team performance metrics',
// }: DashboardHeaderProps) {
// 	return (
// 		<div className='flex flex-col md:flex-row md:items-center justify-between w-full max-w-[426px] h-[60px] md:max-w-none'>
// 			<div>
// 				<h1 className='font-dm-sans font-semibold text-2xl md:text-3xl leading-none tracking-[-0.02em] text-gray-900'>
// 					{title}
// 				</h1>
// 				<p className='font-dm-sans font-medium text-base md:text-lg leading-none tracking-[-0.03em] text-gray-600 mt-2'>
// 					{subtitle}
// 				</p>
// 			</div>
// 		</div>
// 	);
// }


import React from 'react';
import Image from 'next/image';

export default function DashboardHeader() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between">
      <div>
        <h1 className="font-dm-sans font-semibold text-[28px] leading-tight tracking-[-0.02em] text-[#101828]">
          Executive Dashboard
        </h1>
        <p className="font-dm-sans font-medium text-base leading-tight tracking-[-0.03em] text-[#667085] mt-1">
          Organization-wide overview and team performance metrics
        </p>
      </div>
{/*       
      <div className="flex items-center gap-3 mt-4 md:mt-0">
        <button className="flex items-center gap-2 px-4 py-2 border border-[#D0D5DD] rounded-lg bg-white hover:bg-gray-50 transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.6667 2.66675H3.33333C2.59695 2.66675 2 3.2637 2 4.00008V12.0001C2 12.7365 2.59695 13.3334 3.33333 13.3334H12.6667C13.403 13.3334 14 12.7365 14 12.0001V4.00008C14 3.2637 13.403 2.66675 12.6667 2.66675Z" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10.6667 1.33325V3.99992" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5.33333 1.33325V3.99992" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 6.66675H14" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-sm font-medium text-[#344054]">Today</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6L8 10L12 6" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#D0D5DD] rounded-lg hover:bg-gray-50">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 13.3334C11.3137 13.3334 14 10.6471 14 7.33341C14 4.0197 11.3137 1.33341 8 1.33341C4.68629 1.33341 2 4.0197 2 7.33341C2 10.6471 4.68629 13.3334 8 13.3334Z" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 4V8L10 9.33333" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-sm font-medium text-[#344054]">Last 7 days</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6L8 10L12 6" stroke="#667085" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div> */}
    </div>
  );
}