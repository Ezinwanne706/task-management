'use client';

import React from 'react';
import Link from 'next/link';

interface ViewAllButtonProps {
  href: string;
  label?: string;
  customColor?: string; // Optional: can be passed from MetricCard
}

export default function ViewAllButton({ 
  href, 
  label = "View All", 
  customColor = "#1D58D8" 
}: ViewAllButtonProps) {
  return (
    <Link
      href={href}
      style={{ color: customColor }}
      className="inline-flex items-center text-[13px] font-bold transition-opacity hover:opacity-80"
    >
      {label}
      <svg 
        className="w-3.5 h-3.5 ml-1" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
        style={{ stroke: customColor }}
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}