'use client';

import React from 'react';
import Image from 'next/image';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface ActivityItemProps {
  name: string;
  action: string;
  task: string;
  time: string;
  avatar: string;
}

export default function ActivityItem({ name, action, task, time, avatar }: ActivityItemProps) {
  // Ensure the path starts with a slash for the public folder
  const src = avatar.startsWith('/') ? avatar : `/${avatar}`;

  return (
    <div className="flex gap-4 py-5 border-b border-gray-50 last:border-0 group flex-1 items-center">
      {/* We use the Avatar root for the circle/border styling.
         We use Next.js Image inside it because it handles SVGs better than AvatarImage.
      */}
      <Avatar className="h-10 w-10 shrink-0 border border-gray-100 shadow-sm relative overflow-hidden">
        <Image 
          src={src} 
          alt={name} 
          fill 
          className="object-cover"
          priority // Added priority to ensure activity feed icons load fast
        />
        
        {/* This appears only if the Image fails to load */}
        <AvatarFallback className="bg-blue-50 text-[#1D58D8] text-[10px] font-bold">
          {name.split(' ').map(n => n[0]).join('')}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-1">
        <p className="text-[15px] leading-relaxed text-[#344054]">
          <span className="font-bold text-[#101828] group-hover:text-[#1D58D8] transition-colors">
            {name} 
          </span> 
          {' '}{action} <br /> <span className="font-semibold italic">“{task}”</span> 
        </p>
        <p className="text-[12px] text-[#98A2B3] font-medium">{time}</p>
      </div>
    </div>
  );
}