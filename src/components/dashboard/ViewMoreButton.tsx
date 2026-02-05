'use client';

import React from 'react';
import Link from 'next/link';

interface ViewMoreButtonProps {
  href: string;
  label?: string;
  className?: string;
}

export default function ViewMoreButton({ 
  href, 
  label = "View More",
  className = ""
}: ViewMoreButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center text-[13px] font-semibold text-[#1D58D8] hover:opacity-80 transition-opacity ${className}`}
    >
      {label}
      <svg 
        className="w-3.5 h-3.5 ml-1" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
        strokeWidth={2.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}