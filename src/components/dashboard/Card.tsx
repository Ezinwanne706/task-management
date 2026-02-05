import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: string;
  borderRadius?: string;
  width?: string;
  height?: string;
  gap?: string;
}

export default function Card({
  children,
  className = '',
  padding = 'p-6',
  borderRadius = 'rounded-xl',
  width = 'w-full',
  height = '',
  gap = '',
}: CardProps) {
  return (
    <div
      className={`
        bg-white border border-[#EAECF0] shadow-xs
        ${width} ${height} ${padding} ${borderRadius} ${gap} ${className}
      `}
    >
      {children}
    </div>
  );
}