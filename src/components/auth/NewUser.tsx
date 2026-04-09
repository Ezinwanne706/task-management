
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '../ui/toast';

type SetupStep = 'signup' | 'verify';

export default function NewUser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  // Navigation State
  const [step, setStep] = useState<SetupStep>('signup');
  
  // Data State
  const [email, setEmail] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']); 
  
  // UI States
  const [passwordError, setPasswordError] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpError, setOtpError] = useState('');

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  useEffect(() => {
    if (step === 'verify' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(false);

    if (password !== confirmPassword) {
      setPasswordError(true);
      showToast('Passwords do not match', 'error');
      return;
    }

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(password)) {
      showToast('Password must contain at least 8 characters, one uppercase, one lowercase, and one number', 'error');
      return;
    }

    setIsLoading(true);
    // Simulate API delay for sending code
    setTimeout(() => {
      setIsLoading(false);
      setStep('verify');
      setCountdown(60);
      showToast('Verification code sent to your email!', 'success');
    }, 1500);
  };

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

  const handleResendCode = () => {
    if (countdown > 0) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      showToast('New code sent!', 'success');
    }, 1000);
  };

  const handleVerifyRegistration = () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setOtpError('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    setOtpError('');

    // Simulate API registration 
    setTimeout(() => {
      setIsLoading(false);
      showToast('Account verified successfully!', 'success');
      router.push('/login');
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6 relative">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        <div className="mb-8">
          <Image src="/Protrack.svg" alt="ProTrack Logo" width={50} height={50} priority />
        </div>

        {step === 'signup' && (
          <div className="w-full animate-in fade-in zoom-in-95 duration-500">
            <div className="text-center mb-8">
              <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
                Sign Up
              </h1>
            </div>

            <form onSubmit={handleSignUpSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900 ml-1">Invitation Code</label>
                <input
                  type="number"
                  value={invitationCode}
                  onChange={(e) => setInvitationCode(e.target.value)}
                  placeholder="Enter code"
                  required
                  className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900 ml-1">Password</label>
                <div className="relative">
                  <input 
                    type={showPass ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    required 
                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12" 
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900 ml-1">Confirm Password</label>
                <div className="relative">
                  <input 
                    type={showConfirmPass ? "text" : "password"} 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password" 
                    required 
                    className={`w-full p-4 bg-white border rounded-2xl outline-none focus:ring-4 transition-all text-gray-800 font-medium pr-12 ${passwordError ? 'border-red-500 focus:ring-red-50' : 'border-gray-200 focus:ring-gray-50'}`} 
                  />
                  <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl">
                  <AlertCircle size={16} />
                  <p className="text-xs font-bold">Passwords do not match.</p>
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-black transition-all disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Sign Up"}
              </button>
            </form>
          </div>
        )}

        {step === 'verify' && (
          <div className="w-full text-center animate-in fade-in slide-in-from-right-4 duration-500">
            <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
              Verify Email
            </h1>
            <p className="text-gray-500 font-medium tracking-tight mb-8">
              We've sent a code to <span className="font-bold text-gray-900">{email || 'your email'}</span>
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
                />
              ))}
            </div>

            <div className="mb-8">
              <p className="text-sm font-bold text-gray-500">
                Didn't receive the email?{' '}
                {countdown > 0 ? (
                  <span className="text-gray-400">Resend in {countdown}s</span>
                ) : (
                  <button type="button" onClick={handleResendCode} className="text-blue-600 hover:underline font-bold">
                    Click here to resend
                  </button>
                )}
              </p>
            </div>

            <button
              onClick={handleVerifyRegistration}
              disabled={isLoading || otp.some(v => v === '')}
              className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50"
            >
              {isLoading ? <><Loader2 className="animate-spin" size={20} /> Verifying...</> : 'Complete Verification'}
            </button>

            <div className="mt-8 text-center">
              <p className="text-gray-500 text-sm">
                Already have an account?{' '}
                <Link href="/login" className="text-blue-600 font-bold hover:underline">
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// /* eslint-disable react/no-unescaped-entities */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// 'use client';

// import React, { useState, useRef, useEffect } from 'react';
// import Image from 'next/image';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { Eye, EyeOff, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
// import Link from 'next/link';
// import { useToast } from '../ui/toast';
// import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
// import { verifyEmail } from '@/actions/auth/verifyEmail';
// import { resetPassword } from '@/actions/auth/resetPassword';

// type SetupStep = 'intro' | 'verify' | 'password';

// export default function NewUser() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const { showToast } = useToast();
  
//   // Navigation State
//   const [step, setStep] = useState<SetupStep>('intro');
  
//   // Get email from URL params (passed from login when first time user)
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6 digits for OTP
  
//   // UI States
//   const [passwordError, setPasswordError] = useState(false);
//   const [showPass, setShowPass] = useState(false);
//   const [showConfirmPass, setShowConfirmPass] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [countdown, setCountdown] = useState(0);
//   const [otpError, setOtpError] = useState('');
//   const [userName, setUserName] = useState('');

//   const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

//   // Get email from URL on mount
//   useEffect(() => {
//     const emailParam = searchParams.get('email');
//     const nameParam = searchParams.get('name');
    
//     if (emailParam) {
//       setEmail(decodeURIComponent(emailParam));
//     }
    
//     if (nameParam) {
//       setUserName(decodeURIComponent(nameParam));
//     } else {
//       // Extract name from email or use default
//       const extractedName = emailParam ? emailParam.split('@')[0].split('.')[0] : 'User';
//       setUserName(extractedName.charAt(0).toUpperCase() + extractedName.slice(1));
//     }
//   }, [searchParams]);

//   // Focus first OTP input when verify step loads
//   useEffect(() => {
//     if (step === 'verify' && inputRefs.current[0]) {
//       inputRefs.current[0].focus();
//     }
//   }, [step]);

//   // Countdown timer for resend
//   useEffect(() => {
//     if (countdown > 0) {
//       const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [countdown]);

//   // Step 1: Intro Logic - Send verification code
//   const handleStartSetup = async () => {
//     if (!email) {
//       showToast('Email address is required', 'error');
//       return;
//     }
    
//     setStep('verify');
//     await handleSendVerification();
//   };

//   // Send verification code
//   const handleSendVerification = async () => {
//     setIsLoading(true);
//     try {
//       const response = await sendEmailVerification(email);
//       if (response.status) {
//         showToast('Verification code sent to your email!', 'success');
//         setCountdown(60);
//       } else {
//         throw new Error(response.message || 'Failed to send code');
//       }
//     } catch (error: any) {
//       showToast(error.message || 'Failed to send verification code', 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // OTP Input Handlers
//   const handleOtpChange = (value: string, index: number) => {
//     if (!/^\d*$/.test(value)) return;
    
//     const newOtp = [...otp];
//     newOtp[index] = value.substring(value.length - 1);
//     setOtp(newOtp);
//     setOtpError('');
    
//     // Auto-focus next input
//     if (value && index < 5) {
//       inputRefs.current[index + 1]?.focus();
//     }
    
//     // Auto-submit when all 6 digits are entered
//     const otpString = [...newOtp].join('');
//     if (otpString.length === 6 && !isLoading) {
//       handleVerifyEmail();
//     }
//   };

//   const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
//     if (e.key === 'Backspace' && !otp[index] && index > 0) {
//       inputRefs.current[index - 1]?.focus();
//     }
    
//     if (e.key === 'ArrowLeft' && index > 0) {
//       inputRefs.current[index - 1]?.focus();
//     }
    
//     if (e.key === 'ArrowRight' && index < 5) {
//       inputRefs.current[index + 1]?.focus();
//     }
    
//     if (e.key === 'Enter') {
//       const otpString = otp.join('');
//       if (otpString.length === 6) {
//         handleVerifyEmail();
//       }
//     }
//   };

//   const handleResendCode = async () => {
//     if (countdown > 0) return;
//     await handleSendVerification();
//     setOtp(['', '', '', '', '', '']);
//     setOtpError('');
//   };

//   // Verify OTP
//   const handleVerifyEmail = async () => {
//     const otpCode = otp.join('');
    
//     if (otpCode.length !== 6) {
//       setOtpError('Please enter a valid 6-digit code');
//       return;
//     }

//     setIsLoading(true);
//     setOtpError('');

//     try {
//       const response = await verifyEmail(email, otpCode);
      
//       if (response.status) {
//         showToast('Email Verified Successfully!', 'success');
//         setStep('password');
//       } else {
//         throw new Error(response.message || 'Invalid verification code');
//       }
//     } catch (error: any) {
//       setOtpError(error.message || 'Invalid verification code');
//       setOtp(['', '', '', '', '', '']);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Reset Password
//   const handlePasswordSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setPasswordError(false);

//     if (password !== confirmPassword) {
//       setPasswordError(true);
//       showToast('Passwords do not match', 'error');
//       return;
//     }

//     // Validate password strength
//     const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
//     if (!passwordRegex.test(password)) {
//       showToast('Password must contain at least 8 characters, one uppercase, one lowercase, and one number', 'error');
//       return;
//     }

//     const otpCode = otp.join('');
//     if (otpCode.length !== 6) {
//       showToast('Verification code is required', 'error');
//       setStep('verify');
//       return;
//     }

//     setIsLoading(true);

//     try {
//       const response = await resetPassword(email, password, otpCode);
      
//       if (response.status) {
//         showToast('Password reset successfully! Please login.', 'success');
        
//         // Clear any stored data
//         localStorage.removeItem('protrack_setup_in_progress');
        
//         // Redirect to login
//         setTimeout(() => {
//           router.push('/login?reset=success');
//         }, 1500);
//       } else {
//         throw new Error(response.message || 'Failed to reset password');
//       }
//     } catch (error: any) {
//       showToast(error.message || 'Failed to reset password', 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-white p-6 relative">
//       <div className="w-full max-w-[440px] flex flex-col items-center">
//         {/* Logo */}
//         <div className="mb-8">
//           <Image src="/Protrack.svg" alt="ProTrack Logo" width={50} height={50} priority />
//         </div>

//         {/* STEP 1: INTRO - Welcome Screen */}
//         {step === 'intro' && (
//           <div className="text-center animate-in fade-in zoom-in-95 duration-500 w-full">
//             <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//               Welcome to ProTrack, {userName}
//             </h1>
//             <p className="text-gray-500 font-medium tracking-tight mb-8">
//               Your account has been pre-configured. To finalize your account setup and ensure your data is secure, please reset your temporary password.
//             </p>
            
//             <button 
//               onClick={handleStartSetup}
//               disabled={isLoading}
//               className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-black transition-all disabled:opacity-50"
//             >
//               Proceed to Reset Password
//             </button>
//           </div>
//         )}

//         {/* STEP 2: VERIFY - OTP Screen */}
//         {step === 'verify' && (
//           <div className="w-full text-center animate-in fade-in slide-in-from-right-4 duration-500">
//             <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//               Verify Email
//             </h1>
//             <p className="text-gray-500 font-medium tracking-tight mb-8">
//               We've sent a code to{' '}
//               <span className="font-bold text-gray-900">{email}</span>
//             </p>

//             {otpError && (
//               <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-sm">
//                 <AlertCircle size={16} />
//                 <span>{otpError}</span>
//               </div>
//             )}

//             {/* 6-Digit OTP Input */}
//             <div className="flex justify-center gap-2 mb-8">
//               {otp.map((digit, i) => (
//                 <input
//                   key={i}
//                   type="text"
//                   inputMode="numeric"
//                   maxLength={1}
//                   value={digit}
//                   ref={(el) => { inputRefs.current[i] = el; }}
//                   onChange={(e) => handleOtpChange(e.target.value, i)}
//                   onKeyDown={(e) => handleOtpKeyDown(e, i)}
//                   className={`w-14 h-14 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none
//                     ${digit !== '' 
//                       ? 'bg-gray-50 border-gray-900 text-gray-900' 
//                       : 'border-gray-200 text-gray-900 focus:border-gray-900'
//                     }
//                     ${otpError ? 'border-red-500 bg-red-50' : ''}
//                   `}
//                   disabled={isLoading}
//                 />
//               ))}
//             </div>

//             {/* Resend Section */}
//             <div className="mb-8">
//               <p className="text-sm font-bold text-gray-500">
//                 Didn't receive the email?{' '}
//                 {countdown > 0 ? (
//                   <span className="text-gray-400">Resend in {countdown}s</span>
//                 ) : (
//                   <button
//                     type="button"
//                     onClick={handleResendCode}
//                     disabled={isLoading}
//                     className="text-blue-600 hover:underline font-bold disabled:opacity-50"
//                   >
//                     {isLoading ? 'Sending...' : 'Click here to resend'}
//                   </button>
//                 )}
//               </p>
//             </div>

//             <button
//               onClick={handleVerifyEmail}
//               disabled={isLoading || otp.some(v => v === '')}
//               className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50"
//             >
//               {isLoading ? (
//                 <><Loader2 className="animate-spin" size={20} /> Verifying...</>
//               ) : (
//                 'Verify Email'
//               )}
//             </button>
//           </div>
//         )}

//         {/* STEP 3: PASSWORD - Reset Password Screen */}
//         {step === 'password' && (
//           <div className="w-full animate-in fade-in slide-in-from-right-4 duration-500">
//             <div className="text-center mb-8">
//               <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//                 Reset Password
//               </h1>
//             </div>

//             <form onSubmit={handlePasswordSubmit} className="w-full space-y-5">
//               {/* Email Field - Readonly */}
//               <div className="space-y-2">
//                 <label className="text-sm font-bold text-gray-900 ml-1">Email</label>
//                 <input
//                   type="email"
//                   value={email}
//                   readOnly
//                   className="w-full p-4 bg-gray-50 border-gray-200 border rounded-2xl text-gray-600 font-medium outline-none cursor-not-allowed"
//                 />
//               </div>

//               {/* New Password */}
//               <div className="space-y-2">
//                 <label className="text-sm font-bold text-gray-900 ml-1">Enter New Password</label>
//                 <div className="relative">
//                   <input 
//                     type={showPass ? "text" : "password"} 
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     placeholder="Enter password"
//                     required 
//                     className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12" 
//                   />
//                   <button 
//                     type="button" 
//                     onClick={() => setShowPass(!showPass)} 
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                   >
//                     {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>
//                 <p className="text-xs text-gray-400 ml-1">
//                   Minimum 8 characters with at least 1 uppercase, 1 lowercase, and 1 number
//                 </p>
//               </div>

//               {/* Confirm Password */}
//               <div className="space-y-2">
//                 <label className="text-sm font-bold text-gray-900 ml-1">Confirm New Password</label>
//                 <div className="relative">
//                   <input 
//                     type={showConfirmPass ? "text" : "password"} 
//                     value={confirmPassword}
//                     onChange={(e) => setConfirmPassword(e.target.value)}
//                     placeholder="Confirm new password" 
//                     required 
//                     className={`w-full p-4 bg-white border rounded-2xl outline-none focus:ring-4 transition-all text-gray-800 font-medium pr-12 ${
//                       passwordError ? 'border-red-500 focus:ring-red-50' : 'border-gray-200 focus:ring-gray-50'
//                     }`} 
//                   />
//                   <button 
//                     type="button" 
//                     onClick={() => setShowConfirmPass(!showConfirmPass)} 
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                   >
//                     {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>
//               </div>

//               {passwordError && (
//                 <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl">
//                   <AlertCircle size={16} />
//                   <p className="text-xs font-bold">Passwords do not match.</p>
//                 </div>
//               )}
              
//               <button 
//                 type="submit" 
//                 disabled={isLoading} 
//                 className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {isLoading ? (
//                   <><Loader2 className="animate-spin" size={20} /> Resetting Password...</>
//                 ) : (
//                   "Reset Password & Go to Dashboard"
//                 )}
//               </button>

//               {/* Login Link */}
//               <p className="mt-8 text-sm font-bold text-gray-500 text-center">
//                 Already have an account?{' '}
//                 <Link href="/login" className="text-blue-600 hover:underline">
//                   Log in
//                 </Link>
//               </p>
//             </form>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }