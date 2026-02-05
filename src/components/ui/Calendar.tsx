'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface CalendarProps {
  variant: 'header' | 'button';
  label: string;
}

export default function Calendar({ variant, label }: CalendarProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Static data for February 2026
  const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const monthName = "February 2026";
  
  // February 2026 starts on a Sunday (1st) and has 28 days
  const days = Array.from({ length: 28 }, (_, i) => i + 1);

  if (variant === 'header') {
    return (
      <div className='flex items-center gap-3'>
        <div className='bg-[#1D58D8] w-8 h-8 rounded-lg flex items-center justify-center shrink-0'>
          <Image src='/Calendar-blue.svg' width={18} height={18} alt='' className='brightness-0 invert' />
        </div>
        <h2 className='font-bold text-[20px] text-[#101828]'>{label}</h2>
      </div>
    );
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className='flex items-center gap-2 px-3 py-2 border border-[#EAECF0] rounded-lg bg-white text-[13px] font-medium text-[#344054] hover:bg-gray-50 shadow-sm transition-all'
      >
        <div className="relative w-4 h-4">
          <Image src="/Calendar (1).svg" alt="calendar" fill />
        </div>
        {label}
        <span className={`text-[10px] text-[#667085] transition-transform ${isOpen ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-[280px] bg-white border border-[#EAECF0] rounded-xl shadow-xl z-[100] p-4 animate-in fade-in zoom-in duration-200">
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-[14px] font-bold text-[#101828]">{monthName}</span>
            <div className="flex gap-2">
              <button className="p-1 hover:bg-gray-100 rounded">{'<'}</button>
              <button className="p-1 hover:bg-gray-100 rounded">{'>'}</button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 mb-2">
            {daysOfWeek.map(day => (
              <div key={day} className="text-center text-[11px] font-semibold text-[#667085] py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map(day => (
              <button 
                key={day}
                onClick={() => setIsOpen(false)}
                className={`text-center py-2 text-[12px] rounded-md transition-colors
                  ${day === 5 ? 'bg-[#1D58D8] text-white font-bold' : 'text-[#344054] hover:bg-[#F2F4F7]'}
                `}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}