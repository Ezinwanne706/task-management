'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '../ui/toast';

type SetupStep = 'intro' | 'verify' | 'password';

export default function NewUser() {
  const router = useRouter();
  const { showToast } = useToast();
  
  // Navigation State
  const [step, setStep] = useState<SetupStep>('intro');

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '']); 
  
  // UI States
  const [passwordError, setPasswordError] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 1: Intro Logic
  const handleStartSetup = () => {
    setStep('verify');
  };

  // Step 2: Verification Logic
  useEffect(() => {
    if (step === 'verify' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  const handleOtpChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return; 
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    if (value && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleFinalVerify = async () => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    showToast("Your Email Has Been Verified!", "success");
    setIsLoading(false);
    setIsVerified(true);
    
    setTimeout(() => {
      setIsVerified(false);
      setStep('password');
    }, 1000);
  };

  // Step 3: Password Logic

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(false);

    if (password !== confirmPassword) {
      setPasswordError(true);
      return; 
    }

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    showToast("Your password has been reset successfully!", "success");
    setIsLoading(false);
    
    localStorage.setItem('protrack_new_user', 'true');
    localStorage.removeItem('protrack_welcome_played'); 
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6 relative">

      <div className="w-full max-w-[440px] flex flex-col items-center">

        <div >
          <Image src="/Protrack.svg" alt="Logo" width={50} height={50} priority />
        </div>

        {/*  STEP 1: INTRO  */}
        {step === 'intro' && (
          <div className="text-center animate-in fade-in zoom-in-95 duration-500">
            <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
              Welcome to ProTrack, Emmanuel
            </h1>
            <p className="text-gray-500 font-medium tracking-tight mb-8">
              Your account has been pre-configured. To finalize your account setup and ensure your data is secure, please reset your temporary password.
            </p>
            <button 
              onClick={handleStartSetup}
              className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-black transition-all"
            >
              Proceed to Reset Password
            </button>
          </div>
        )}

        {/*  STEP 2: VERIFY  */}
        {step === 'verify' && (
          <div className="w-full text-center animate-in fade-in slide-in-from-right-4 duration-500">
            <button 
              onClick={() => setStep('intro')}
              className="absolute left-8 top-8 text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-2 font-bold text-sm"
            >
              <ArrowLeft size={20} /> Back
            </button>

            <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
              Verify Email
            </h1>
            <p className="text-gray-500 font-medium tracking-tight mb-8">
              We’ve sent a code to <span className="font-bold text-gray-900">{email || 'your email'}</span>
            </p>

            <div className="flex justify-center gap-3 mb-8">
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
                  className={`w-19 h-14 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none
                    ${digit !== '' 
                      ? 'bg-gray-50 border-gray-900 text-gray-900' 
                      : 'border-gray-200 text-gray-900 focus:border-gray-900'
                    }`}
                />
              ))}
            </div>

            <p className="text-sm font-bold text-gray-500 mb-8">
              Didn’t get a code? <button type="button" className="text-blue-600 hover:underline font-bold">Click here to resend.</button>
            </p> 

            <button 
              onClick={handleFinalVerify}
              disabled={isLoading || otp.some(v => v === '')} 
              className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black shadow-xl transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Reset Password"}
            </button>
          </div>
        )}

        {/*  STEP 3: PASSWORD  */}
        {step === 'password' && (
          <div className="w-full animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center mb-8">
              <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
                Reset Password
              </h1>
            </div>

            <form onSubmit={handlePasswordSubmit} className="w-full space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900 ml-1">Email</label>
                <input
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="graceayanu@redtechlimited.com" 
                  className="w-full p-4 bg-white border-gray-200 border rounded-2xl text-gray-800 font-medium outline-none focus:ring-4 focus:ring-gray-50 transition-all" 
                  required
                  //disabled
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900 ml-1">Password</label>
                <div className="relative">
                  <input 
                    type={showPass ? "text" : "password"} 
                    minLength={8}
                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                    title="Must contain at least 8 characters, including one uppercase, one lowercase, and one number."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password" 
                    required 
                    className={`w-full p-4 bg-white border rounded-2xl outline-none focus:ring-4 transition-all text-gray-800 font-medium pr-12 ${passwordError ? 'border-red-500 focus:ring-red-50' : 'border-gray-200 focus:ring-gray-50'}`} 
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
              
              <button type="submit" disabled={isLoading} className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center gap-2">
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Reset Password & Go to Dashboard"}
              </button>
              <p className="mt-8 text-sm font-bold text-gray-500 justify-center items-center">
              Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Log in</Link>
            </p> 
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// 'use client';

// import React, { useState } from 'react';
// import Image from 'next/image';
// import { useRouter } from 'next/navigation';
// import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
// import VerificationModal from './VerificationModal';
// import Link from 'next/link';

// export default function NewUser() {
//   const router = useRouter();
  
//   const [email, setEmail] = useState('');
//   // 1. New states for passwords
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [passwordError, setPasswordError] = useState(false);

//   const [showPass, setShowPass] = useState(false);
//   const [showConfirmPass, setShowConfirmPass] = useState(false);
//   const [showVerification, setShowVerification] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isVerified, setIsVerified] = useState(false);

//   const handleConfirmAccount = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setPasswordError(false);

//     if (password !== confirmPassword) {
//       setPasswordError(true);
//       return; 
//     }

//     setIsLoading(true);
//     await new Promise(r => setTimeout(r, 1000));
//     setIsLoading(false);
//     setShowVerification(true);
//   };

//   const handleFinalVerify = async () => {
//     setIsLoading(true);
//     await new Promise(r => setTimeout(r, 1500));
//     setIsLoading(false);
//     setShowVerification(false);
//     setIsVerified(true);
    
//     localStorage.setItem('protrack_new_user', 'true');
//     localStorage.removeItem('protrack_welcome_played'); 
    
//     setTimeout(() => router.push('/dashboard'), 2000);
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-white p-6 relative">
//       {/* SUCCESS TOAST */}
//       {isVerified && (
//         <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md animate-in slide-in-from-top-full duration-500">
//           <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between shadow-lg">
//             <div className="flex items-center gap-3">
//               <div className="bg-green-500 rounded-full p-1">
//                 <CheckCircle2 size={18} className="text-white" />
//               </div>
//               <div>
//                 <p className="text-sm font-bold text-gray-900">Successful!</p>
//                 <p className="text-xs text-gray-600">Your account has been verified.</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {showVerification && (
//         <VerificationModal 
//           email={email}
//           isLoading={isLoading}
//           onVerify={handleFinalVerify}
//           onClose={() => setShowVerification(false)}
//         />
//       )}

//       <div className={`w-full max-w-[440px] flex flex-col items-center transition-all duration-500 ${showVerification ? 'blur-sm opacity-50' : ''}`}>
//         <div className="mb-4 p-2 bg-gray-900 rounded-xl shadow-lg">
//           <Image src="/Protrack.svg" alt="Logo" width={32} height={32} priority />
//         </div>

//         <div className="text-center mb-8">
//           <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//             Welcome to ProTrack!
//           </h1>
//           <p className="text-gray-500 font-medium tracking-tight">
//             Before you get started, let's setup your account.
//           </p>
//         </div>

//         <form onSubmit={handleConfirmAccount} className="w-full space-y-5">
//           <div className="space-y-2">
//             <label className="text-sm font-bold text-gray-900 ml-1">Email</label>
//             <input
//               type='email'
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="graceayanu@redtechlimited.com" 
//               className="w-full p-4 bg-white border-gray-200 border rounded-2xl text-gray-800 font-medium outline-none focus:ring-4 focus:ring-gray-50 transition-all" 
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <label className="text-sm font-bold text-gray-900 ml-1">Password</label>
//             <div className="relative">
//               <input 
//                 type={showPass ? "text" : "password"} 
//                 minLength={8}
//                 value={password}
//                 pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
//                 title="Must contain at least 8 characters, including one uppercase, one lowercase, and one number."
//                 onChange={(e) => setPassword(e.target.value)}
//                 placeholder="Enter password" 
//                 required 
//                 className={`w-full p-4 bg-white border rounded-2xl outline-none focus:ring-4 transition-all text-gray-800 font-medium pr-12 ${passwordError ? 'border-red-500 focus:ring-red-50' : 'border-gray-200 focus:ring-gray-50'}`} 
//               />
//               <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
//                 {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
//               </button>
//             </div>
//           </div>

//           <div className="space-y-2">
//             <label className="text-sm font-bold text-gray-900 ml-1">Confirm Password</label>
//             <div className="relative">
//               <input 
//                 type={showConfirmPass ? "text" : "password"} 
//                 value={confirmPassword}
//                 pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
//                 title="Must contain at least 8 characters, including one uppercase, one lowercase, and one number."
//                 onChange={(e) => setConfirmPassword(e.target.value)}
//                 placeholder="Confirm password" 
//                 required 
//                 className={`w-full p-4 bg-white border rounded-2xl outline-none focus:ring-4 transition-all text-gray-800 font-medium pr-12 ${passwordError ? 'border-red-500 focus:ring-red-50' : 'border-gray-200 focus:ring-gray-50'}`} 
//               />
//               <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
//                 {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
//               </button>
//             </div>
//           </div>

//           {passwordError && (
//             <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl animate-in fade-in slide-in-from-top-1">
//               <AlertCircle size={16} />
//               <p className="text-xs font-bold">Passwords do not match. Please try again.</p>
//             </div>
//           )}
          
//           <button type="submit" disabled={isLoading} className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl mt-4 hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-70">
//             {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Confirm Account"}
//           </button>
//         </form>
//         <p className="mt-8 text-sm font-bold text-gray-500">
//           Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Log in</Link>
//         </p>
//       </div>
//     </div>
//   );
// }