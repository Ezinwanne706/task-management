/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { signupStaff } from '@/actions/auth/signupStaff';

type SetupStep = 'signup' | 'success';

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const invitationCodeFromUrl = searchParams.get('code') || '';
  
  const [step, setStep] = useState<SetupStep>('signup');
  const [invitationCode, setInvitationCode] = useState(invitationCodeFromUrl);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [generalError, setGeneralError] = useState('');

  useEffect(() => {
    if (invitationCodeFromUrl) {
      setInvitationCode(invitationCodeFromUrl);
    }
  }, [invitationCodeFromUrl]);

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(false);
    setGeneralError('');

    if (!invitationCode.trim()) {
      setGeneralError('Invitation code is required');
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError(true);
      showToast('Passwords do not match', 'error');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      showToast('Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character', 'error');
      return;
    }

    setIsLoading(true);

    try {
      const response = await signupStaff(invitationCode, password, confirmPassword);
      
      if (response.status) {
        setStep('success');
        showToast('Account created successfully!', 'success');
        
        setTimeout(() => {
          router.push('/login?accountCreated=true');
        }, 3000);
      } else {
        throw new Error(response.message || 'Signup failed');
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setGeneralError(err.message || 'Failed to create account');
      showToast(err.message || 'Signup failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-[440px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-6 p-4 bg-green-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          <h1 className="text-[32px] font-black text-gray-900 mb-3">Account Created! 🎉</h1>
          <p className="text-gray-500 font-medium mb-4">Your account has been successfully created.</p>
          <p className="text-gray-400 text-sm mb-8">Redirecting you to login...</p>
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6 relative">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        <div className="mb-8">
          <Image src="/Protrack.svg" alt="ProTrack Logo" width={50} height={50} priority />
        </div>

        <div className="w-full animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center mb-8">
            <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
              Complete Your Setup
            </h1>
            <p className="text-gray-500 font-medium">You've been invited! Please set your password to continue.</p>
          </div>

          {invitationCode && (
            <div className="w-full mb-6 p-4 bg-green-50 border border-green-100 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-green-800">Invitation Verified</p>
                  <p className="text-xs text-green-600 mt-1">Your invitation has been verified. Please set your password to continue.</p>
                </div>
              </div>
            </div>
          )}

          {generalError && (
            <div className="w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
              <AlertCircle size={16} className="mt-0.5" />
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSignUpSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900 ml-1">Invitation Code</label>
              <input
                type="text"
                value={invitationCode}
                onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
                placeholder="Enter invitation code"
                required
                readOnly={!!invitationCodeFromUrl}
                className={`w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium uppercase tracking-wider ${invitationCodeFromUrl ? 'bg-gray-100' : ''}`}
                suppressHydrationWarning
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
                  suppressHydrationWarning
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" suppressHydrationWarning>
                  {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <p className="text-xs text-gray-400">Minimum 8 characters with uppercase, lowercase, number, and special character</p>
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
                  suppressHydrationWarning
                />
                <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" suppressHydrationWarning>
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
              suppressHydrationWarning
            >
              {isLoading ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Create Account"}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm">Already have an account? <Link href="/login" className="text-blue-600 font-bold hover:underline">Sign In</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}