// export const ConsistencyScoreCard = () => {
//   const score = 4;
//   const total = 6;
//   const activeStreak = 5;
//   const longestStreak = 8;

//   return (
//     <div className="bg-white p-6 rounded-xl shadow">
//       {/* Top */}
//       <div className="flex justify-between items-start">
//         <div>
//           <h3 className="text-[18px] font-medium text-[#3D3D3D]">
//             Consistency Score
//           </h3>
//           <p className="text-[16px] font-semibold mt-1 text-brandBlue">
//             {score}/{total}
//           </p>
//         </div>
//       </div>

//       {/* Middle row: Fire + legend + values */}
//       <div className="flex items-center mt-4">
//         {/* Fire */}
//         <div className="shrink-0 ml-2">
//           <img src="/emojione_fire.svg" alt="fire" width={80} height={80} />
//         </div>

//         {/* Legend + Values */}
//         <div className="flex flex-1 items-start justify-between ml-28 text-sm text-[#6B7280]">
//           {/* Left: labels */}
//           <div className="space-y-2">
//             <div className="flex items-center gap-2">
//               <span>🔥</span>
//               <span className="text-[12px] font-medium">Active streak</span>
//             </div>

//             <div className="flex items-center gap-2">
//               <span>
//                 <img
//                   src="/longest_streak.svg"
//                   alt="streak"
//                   width={16}
//                   height={16}
//                 />
//               </span>
//               <span className="text-[12px] font-medium">Longest streak</span>
//             </div>
//           </div>

//           {/* Right: values */}
//           <div className="ml-auto relative">
//             {/* Weeks label */}
//             <p className="absolute -top-5 right-0 text-[12px] font-medium text-brandBlue">
//               Weeks
//             </p>

//             <div className="space-y-2">
//               <span className="block font-medium text-[12px] text-[#5D5D5D]">
//                 {activeStreak}
//               </span>
//               <span className="block font-medium text-[12px] text-[#5D5D5D]">
//                 {longestStreak}
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Progress dots */}
//       <div className="flex items-center gap-2 mt-4">
//         {Array.from({ length: total }).map((_, index) => (
//           <span
//             key={index}
//             className={`w-3 h-3 rounded-full ${
//               index < score ? "bg-[#F59E0B]" : "bg-[#E5E7EB]"
//             }`}
//           />
//         ))}
//       </div>
//     </div>
//   );
// };

