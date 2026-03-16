// 'use client';

// import React, { useState, useRef, useEffect } from 'react';
// import Image from 'next/image';
// import { X, Loader2, ArrowLeft } from 'lucide-react';

// interface VerificationModalProps {
//   email: string;
//   isLoading: boolean;
//   onVerify: () => void;
//   onClose: () => void;
// }

// export default function VerificationModal({ email, isLoading, onVerify, onClose }: VerificationModalProps) {
//   const [otp, setOtp] = useState(['', '', '', '','']);
//   const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

//   useEffect(() => {
//     if (inputRefs.current[0]) {
//       inputRefs.current[0].focus();
//     }
//   }, []);

//   const handleChange = (value: string, index: number) => {
//     if (isNaN(Number(value))) return; 

//     const newOtp = [...otp];
//     newOtp[index] = value.substring(value.length - 1);
//     setOtp(newOtp);

//     if (value && index < 4) {
//       inputRefs.current[index + 1]?.focus();
//     }
//   };

//   const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
//     if (e.key === 'Backspace' && !otp[index] && index > 0) {
//       inputRefs.current[index - 1]?.focus();
//     }
//   };

//   return (
//     // Changed fixed inset-0 to min-h-screen and removed background overlay
//     <div className="min-h-screen w-full flex items-center justify-center bg-white p-6 animate-in fade-in duration-500">
      
//       {/* Back Button - Top Left */}
//       <button 
//         onClick={onClose}
//         className="absolute left-8 top-8 text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-2 font-bold text-sm"
//       >
//         <ArrowLeft size={20} />
//         Back
//       </button>

//       <div className="w-full max-w-[440px] flex flex-col items-center">
//         {/* Logo Section */}
//         <div className="mb-6 p-2 bg-gray-900 rounded-xl shadow-lg">
//           <Image src="/Protrack.svg" alt="Logo" width={32} height={32} />
//         </div>

//         <div className="text-center w-full">
//           <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//             Verify Email
//           </h1>
//           <p className="text-gray-500 font-medium tracking-tight mb-8">
//             We’ve sent a code to <span className="font-bold text-gray-900">{email || 'your email'}</span>
//           </p>

//           {/* OTP Input Circles */}
//           <div className="flex justify-center gap-4 mb-8">
//             {otp.map((digit, i) => (
//               <input
//                 key={i}
//                 type="text"
//                 inputMode="numeric"
//                 maxLength={1}
//                 value={digit}
//                 ref={(el) => { inputRefs.current[i] = el; }}
//                 onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange(e.target.value, i)}
//                 onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => handleKeyDown(e, i)}
//                 className={`w-14 h-16 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none
//                   ${digit !== '' 
//                     ? 'bg-gray-50 border-gray-900 text-gray-900' 
//                     : 'border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-4 focus:ring-gray-50'
//                   }`}
//               />
//             ))}
//           </div>

//           <p className="text-sm font-bold text-gray-500 mb-8">
//             Didn’t get a code? <button type="button" className="text-blue-600 hover:underline">Click to resend</button>
//           </p> 

//           <button 
//             onClick={onVerify}
//             disabled={isLoading || otp.some(v => v === '')} 
//             className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify Identity"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }