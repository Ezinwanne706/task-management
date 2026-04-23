// /* eslint-disable react/no-unescaped-entities */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // components/auth/VerifyEmailForm.tsx

// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import Image from 'next/image';
// import Link from 'next/link';
// import { Loader2, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
// import { verifyEmail } from '@/actions/auth/verifyEmail';
// import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
// import { useToast } from '@/components/ui/toast';

// export default function VerifyEmailForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const { showToast } = useToast();
  
//   const [otp, setOtp] = useState(['', '', '', '', '', '']);
//   const [email, setEmail] = useState('');
//   const [invitationCode, setInvitationCode] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [otpError, setOtpError] = useState('');
//   const [countdown, setCountdown] = useState(0);
//   const [success, setSuccess] = useState(false);

//   const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

//   useEffect(() => {
//     const emailParam = searchParams.get('email');
//     const codeParam = searchParams.get('code');
    
//     if (emailParam) {
//       setEmail(decodeURIComponent(emailParam));
//     }
//     if (codeParam) {
//       setInvitationCode(codeParam);
//     }
    
//     console.log('📧 Email from URL:', emailParam);
//     console.log('🔑 Invitation Code from URL:', codeParam);
//   }, [searchParams]);

//   useEffect(() => {
//     if (inputRefs.current[0]) {
//       inputRefs.current[0].focus();
//     }
//   }, []);

//   useEffect(() => {
//     if (countdown > 0) {
//       const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [countdown]);

//   const handleOtpChange = (value: string, index: number) => {
//     if (!/^\d*$/.test(value)) return;
    
//     const newOtp = [...otp];
//     newOtp[index] = value.substring(value.length - 1);
//     setOtp(newOtp);
//     setOtpError('');
    
//     if (value && index < 5) {
//       inputRefs.current[index + 1]?.focus();
//     }
//   };

//   const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
//     if (e.key === 'Backspace' && !otp[index] && index > 0) {
//       inputRefs.current[index - 1]?.focus();
//     }
//   };

//   const handleResendCode = async () => {
//     if (countdown > 0) return;
    
//     setIsLoading(true);
//     try {
//       await sendEmailVerification(email);
//       setCountdown(60);
//       setOtp(['', '', '', '', '', '']);
//       showToast('New verification code sent!', 'success');
//     } catch (err: any) {
//       showToast(err.message || 'Failed to resend code', 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleVerifyEmail = async () => {
//     const otpCode = otp.join('');
//     if (otpCode.length !== 6) {
//       setOtpError('Please enter a valid 6-digit code');
//       return;
//     }

//     setIsLoading(true);
//     setOtpError('');

//     try {
//       const response = await verifyEmail(email, otpCode, invitationCode);
      
//       console.log('📡 Verify response:', response);

//       if (response.status) {
//         setSuccess(true);
//         showToast('Email verified successfully!', 'success');
        
//         // Redirect to login page after successful verification
//         setTimeout(() => {
//           router.push('/login?verified=true');
//         }, 2000);
//       } else {
//         throw new Error(response.message || 'Invalid verification code');
//       }
//     } catch (err: any) {
//       setOtpError(err.message || 'Invalid verification code');
//       showToast(err.message || 'Verification failed', 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   if (success) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-white p-6">
//         <div className="w-full max-w-[440px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
//           <div className="mb-6 p-4 bg-green-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
//             <CheckCircle2 className="text-green-600" size={40} />
//           </div>
          
//           <h1 className="text-[32px] font-black text-gray-900 mb-3">Email Verified! 🎉</h1>
          
//           <p className="text-gray-500 font-medium mb-4">
//             Your email has been successfully verified.
//           </p>
//           <p className="text-gray-400 text-sm mb-8">
//             Redirecting you to login...
//           </p>
          
//           <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-white p-6">
//       <div className="w-full max-w-[440px] flex flex-col items-center">
//         <div className="mb-8">
//           <Image src="/Protrack.svg" alt="ProTrack Logo" width={50} height={50} priority />
//         </div>

//         <div className="w-full text-center animate-in fade-in slide-in-from-right-4 duration-500">
//           <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//             Verify Your Email
//           </h1>
//           <p className="text-gray-500 font-medium tracking-tight mb-8">
//             We've sent a verification code to <br />
//             <span className="font-bold text-gray-900">{email}</span>
//           </p>

//           {otpError && (
//             <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-sm">
//               <AlertCircle size={16} />
//               <span>{otpError}</span>
//             </div>
//           )}

//           <div className="flex justify-center gap-2 mb-8">
//             {otp.map((digit, i) => (
//               <input
//                 key={i}
//                 type="text"
//                 inputMode="numeric"
//                 maxLength={1}
//                 value={digit}
//                 ref={(el) => { inputRefs.current[i] = el; }}
//                 onChange={(e) => handleOtpChange(e.target.value, i)}
//                 onKeyDown={(e) => handleOtpKeyDown(e, i)}
//                 className={`w-14 h-14 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none
//                   ${digit !== '' ? 'bg-gray-50 border-gray-900 text-gray-900' : 'border-gray-200 text-gray-900 focus:border-gray-900'}
//                   ${otpError ? 'border-red-500 bg-red-50' : ''}`}
//                 disabled={isLoading}
//                 suppressHydrationWarning
//               />
//             ))}
//           </div>

//           <div className="mb-8">
//             <p className="text-sm font-bold text-gray-500">
//               Didn't receive the email?{' '}
//               {countdown > 0 ? (
//                 <span className="text-gray-400">Resend in {countdown}s</span>
//               ) : (
//                 <button 
//                   type="button" 
//                   onClick={handleResendCode} 
//                   className="text-blue-600 hover:underline font-bold disabled:opacity-50"
//                   disabled={isLoading}
//                   suppressHydrationWarning
//                 >
//                   Click here to resend
//                 </button>
//               )}
//             </p>
//           </div>

//           <button
//             onClick={handleVerifyEmail}
//             disabled={isLoading || otp.some(v => v === '')}
//             className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50"
//             suppressHydrationWarning
//           >
//             {isLoading ? (
//               <>
//                 <Loader2 className="animate-spin" size={20} />
//                 Verifying...
//               </>
//             ) : (
//               'Verify Email'
//             )}
//           </button>

//           <Link 
//             href="/login" 
//             className="mt-8 flex items-center justify-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors group"
//           >
//             <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
//             Back to Sign In
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// }

/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Loader2, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { verifyEmail } from '@/actions/auth/verifyEmail';
import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
import { useToast } from '@/components/ui/toast';

export default function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [success, setSuccess] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    const codeParam = searchParams.get('code');
    
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
    if (codeParam) {
      setInvitationCode(codeParam);
    }
    
    console.log('📧 Email from URL:', emailParam);
    console.log('🔑 Invitation Code from URL:', codeParam);
  }, [searchParams]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setOtpError('');
    
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    try {
      await sendEmailVerification(email);
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      showToast('New verification code sent!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to resend code', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setOtpError('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    setOtpError('');

    try {
      const response = await verifyEmail(email, otpCode, invitationCode);
      
      console.log('📡 Verify response:', response);

      if (response.status) {
        setSuccess(true);
        showToast('Email verified successfully!', 'success');
        
        // Redirect to login page after successful verification
        setTimeout(() => {
          router.push('/login?verified=true');
        }, 2000);
      } else {
        throw new Error(response.message || 'Invalid verification code');
      }
    } catch (err: any) {
      setOtpError(err.message || 'Invalid verification code');
      showToast(err.message || 'Verification failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-[440px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-6 p-4 bg-green-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          
          <h1 className="text-[32px] font-black text-gray-900 mb-3">Email Verified! 🎉</h1>
          
          <p className="text-gray-500 font-medium mb-4">
            Your email has been successfully verified.
          </p>
          <p className="text-gray-400 text-sm mb-8">
            Redirecting you to login...
          </p>
          
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        <div className="mb-8">
          <Image src="/Protrack.svg" alt="ProTrack Logo" width={50} height={50} priority />
        </div>

        <div className="w-full text-center animate-in fade-in slide-in-from-right-4 duration-500">
          <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
            Verify Your Email
          </h1>
          <p className="text-gray-500 font-medium tracking-tight mb-8">
            We've sent a verification code to <br />
            <span className="font-bold text-gray-900">{email}</span>
          </p>

          {otpError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle size={16} />
              <span>{otpError}</span>
            </div>
          )}

          <div className="flex justify-center gap-2 mb-8">
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                ref={(el) => { inputRefs.current[i] = el; }}
                onChange={(e) => handleOtpChange(e.target.value, i)}
                onKeyDown={(e) => handleOtpKeyDown(e, i)}
                className={`w-14 h-14 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none
                  ${digit !== '' ? 'bg-gray-50 border-gray-900 text-gray-900' : 'border-gray-200 text-gray-900 focus:border-gray-900'}
                  ${otpError ? 'border-red-500 bg-red-50' : ''}`}
                disabled={isLoading}
                suppressHydrationWarning
              />
            ))}
          </div>

          <div className="mb-8">
            <p className="text-sm font-bold text-gray-500">
              Didn't receive the email?{' '}
              {countdown > 0 ? (
                <span className="text-gray-400">Resend in {countdown}s</span>
              ) : (
                <button 
                  type="button" 
                  onClick={handleResendCode} 
                  className="text-blue-600 hover:underline font-bold disabled:opacity-50"
                  disabled={isLoading}
                  suppressHydrationWarning
                >
                  Click here to resend
                </button>
              )}
            </p>
          </div>

          <button
            onClick={handleVerifyEmail}
            disabled={isLoading || otp.some(v => v === '')}
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50"
            suppressHydrationWarning
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Verifying...
              </>
            ) : (
              'Verify Email'
            )}
          </button>

          <Link 
            href="/login" 
            className="mt-8 flex items-center justify-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}