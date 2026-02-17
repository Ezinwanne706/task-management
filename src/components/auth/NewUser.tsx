"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import VerificationModal from './VerificationModal';

export default function NewUser() {
  const router = useRouter();
  
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  
  const [showVerification, setShowVerification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleConfirmAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsLoading(false);
    setShowVerification(true);
  };

  const handleFinalVerify = async () => {
    setIsLoading(true);
    // Simulate verification delay
    await new Promise(r => setTimeout(r, 1500));
    setIsLoading(false);
    setShowVerification(false);
    setIsVerified(true);
    
    // Redirect to dashboard after showing success message
    setTimeout(() => router.push('/dashboard'), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6 relative">
      
      {/* 1. Success Toast Notification */}
      {isVerified && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md animate-in slide-in-from-top-full duration-500">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="bg-green-500 rounded-full p-1">
                <CheckCircle2 size={18} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Successful!</p>
                <p className="text-xs text-gray-600">Your account has been verified.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Verification Modal Component */}
      {showVerification && (
        <VerificationModal 
          email="emmanuelojo@redtechlimited.com"
          isLoading={isLoading}
          onVerify={handleFinalVerify}
          onClose={() => setShowVerification(false)}
        />
      )}

      {/* 3. Main Registration Form */}
      <div className={`w-full max-w-[440px] flex flex-col items-center transition-all duration-500 ${showVerification ? 'blur-sm opacity-50' : ''}`}>
        
        {/* Logo Section */}
        <div className="mb-4 p-2 bg-gray-900 rounded-xl shadow-lg">
          <Image src="/Protrack.svg" alt="Logo" width={32} height={32} priority />
        </div>

        {/* Header Text */}
        <div className="text-center mb-8">
          <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
            Welcome to ProTrack, Emmanuel
          </h1>
          <p className="text-gray-500 font-medium tracking-tight">
            Before you get started, let's setup your account.
          </p>
        </div>

        <form onSubmit={handleConfirmAccount} className="w-full space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Email</label>
            <input 
              disabled 
              value="emmanuelojo@redtechlimited.com" 
              className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl text-gray-400 font-medium cursor-not-allowed outline-none" 
            />
          </div>

          {/* Primary Password Field */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Password</label>
            <div className="relative">
              <input 
                type={showPass ? "text" : "password"} 
                placeholder="Enter password" 
                required 
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12" 
              />
              <button 
                type="button" 
                onClick={() => setShowPass(!showPass)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Confirm Password</label>
            <div className="relative">
              <input 
                type={showConfirmPass ? "text" : "password"} 
                placeholder="Confirm password" 
                required 
                className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12" 
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPass(!showConfirmPass)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl mt-4 hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Confirm Account"}
          </button>
        </form>
      </div>
    </div>
  );
}