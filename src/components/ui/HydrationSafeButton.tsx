// src/components/ui/HydrationSafeButton.tsx
'use client';

import React, { ButtonHTMLAttributes } from 'react';

interface HydrationSafeButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function HydrationSafeButton({ 
  children, 
  className = '',
  ...props 
}: HydrationSafeButtonProps) {
  return (
    <button
      {...props}
      className={className}
      suppressHydrationWarning={true}
    >
      {children}
    </button>
  );
}