// 'use client';

// import React from 'react';
// import Image from 'next/image';
// import ViewAllButton from './ViewAllButton';

// interface MetricCardProps {
//   title: string;
//   value: string | number;
//   subtitle?: string;
//   showViewAll?: boolean;
//   viewAllLink?: string;
//   borderColor?: string;
//   iconSrc: string; 
// }

// export default function MetricCard({
//   title,
//   value,
//   subtitle,
//   showViewAll = false,
//   viewAllLink = "#",
//   borderColor = "border-[#EAECF0]",
//   iconSrc
// }: MetricCardProps) {
  
//   // 1. Extract the hex color from the border string (e.g., "#F8C117")
//   const colorMatch = borderColor.match(/#([a-fA-F0-9]{6})/);
//   const hexColor = colorMatch ? `#${colorMatch[1]}` : '#1D58D8';

//   // 2. Map background colors based on border color
//   const getBgColor = (border: string) => {
//     if (border.includes('#F8C117')) return 'bg-[#FFFBEB]'; // Yellow
//     if (border.includes('#DC2626')) return 'bg-[#FEF2F2]'; // Red
//     if (border.includes('#1D58D8')) return 'bg-[#EFF6FF]'; // Blue
//     if (border.includes('#22C556')) return 'bg-[#F0FDF4]'; // Green
//     return 'bg-white';
//   };

//   return (
//     <div className={`flex flex-col justify-between p-5 rounded-xl border-2 transition-all hover:shadow-md ${borderColor} ${getBgColor(borderColor)} h-full`}>
//       <div className="space-y-2">
//         <div className="flex items-center gap-2">
//           <div className="relative w-5 h-5 shrink-0">
//             <Image 
//               src={iconSrc} 
//               alt={title} 
//               fill
//               className="object-contain"
//             />
//           </div>
//           <h3 className="text-sm font-semibold text-[#101828]">{title}</h3>
//         </div>
//         {subtitle && (
//           <p className="text-xs text-[#667085] font-medium leading-tight">
//             {subtitle}
//           </p>
//         )}
//       </div>

//       <div className="mt-auto pt-4 space-y-1">
//         <div className="text-3xl font-bold text-[#101828] tracking-tight">{value}</div>
        
//         {/* View All Button - Now taking the border color */}
//         {showViewAll && (
//           <div className="pt-1">
//             <ViewAllButton 
//               href={viewAllLink} 
//               customColor={hexColor} // Passing color to child
//             />
//           </div>
//         )}

//         {/* Special Task Completion Logic */}
//         {title === "Tasks Completion" && (
//           <p className="text-[10px] font-bold mt-1">
//             <span className="text-[#22C556]">156</span> <span className="text-[#667085] font-medium">tasks completed</span>
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

'use client';

import React from 'react';
import Image from 'next/image';
import ViewAllButton from './ViewAllButton';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  showViewAll?: boolean;
  viewAllLink?: string;
  borderColor?: string;
  iconSrc: string; 
}

export default function MetricCard({
  title,
  value,
  subtitle,
  showViewAll = false,
  viewAllLink = "#",
  borderColor = "border-[#EAECF0]",
  iconSrc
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

  return (
    <div className={`flex flex-col justify-between p-5 rounded-xl border-2 transition-all hover:shadow-md ${borderColor} ${getBgColor(borderColor)} h-full`}>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative w-5 h-5 shrink-0">
            <Image src={iconSrc} alt={title} fill className="object-contain" />
          </div>
          <h3 className="text-sm font-semibold text-[#101828]">{title}</h3>
        </div>
        {subtitle && <p className="text-xs text-[#667085] font-medium leading-tight">{subtitle}</p>}
      </div>

      <div className="mt-auto pt-4 space-y-1">
        <div className="text-3xl font-bold text-[#101828] tracking-tight">{value}</div>
        {showViewAll && <ViewAllButton href={viewAllLink} customColor={hexColor} />}
        {title === "Tasks Completion" && (
          <p className="text-[10px] font-bold mt-1">
            <span className="text-[#22C556]">156</span> <span className="text-[#667085] font-medium">tasks completed</span>
          </p>
        )}
      </div>
    </div>
  );
}