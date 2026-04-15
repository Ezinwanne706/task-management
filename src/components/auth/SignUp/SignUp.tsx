/* eslint-disable @typescript-eslint/no-explicit-any */
// components/auth/SignupStaffForm.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowLeft, Building2, Users, Briefcase, Mail } from 'lucide-react';
import { signupStaff } from '@/actions/auth/signupStaff';
import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
import { useToast } from '@/components/ui/toast';

export default function SignupStaffForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const [invitationCode, setInvitationCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [invitationDetails, setInvitationDetails] = useState<{
    organizationName?: string;
    departmentName?: string;
    roleName?: string;
  } | null>(null);

  // Get invitation code from URL
  useEffect(() => {
    const codeParam = searchParams.get('code');
    if (codeParam) {
      setInvitationCode(codeParam);
      console.log('📧 Invitation code from URL:', codeParam);
    } else {
      // If no code in URL, show error
      setError('No invitation code found. Please use the link from your email.');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!invitationCode) {
      setError('Invitation code is missing. Please use the link from your email.');
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, number, and special character');
      return;
    }

    setIsLoading(true);

    try {
      // ✅ Pass confirmPassword as third parameter (3 arguments total)
      const response = await signupStaff(invitationCode, password, confirmPassword);
      
      // ✅ Check if response.data exists before accessing email
      if (response.status && response.data && response.data.email) {
        const userEmail = response.data.email;
        setEmail(userEmail);
        
        // Send verification email
        await sendEmailVerification(userEmail);
        
        setSuccess(true);
        showToast('Account created! Please verify your email.', 'success');
        
        // Redirect to verify email page after 2 seconds
        setTimeout(() => {
          router.push(`/verify-email?email=${encodeURIComponent(userEmail)}&type=staff`);
        }, 2000);
      } else if (response.status && response.data && !response.data.email) {
        // Response has data but no email field
        console.warn('Response data missing email:', response.data);
        setSuccess(true);
        showToast('Account created! Please check your email for verification.', 'success');
        setTimeout(() => {
          router.push('/login?verified=check-email');
        }, 2000);
      } else {
        throw new Error(response.message || 'Signup failed');
      }
    } catch (err: any) {
      setError(err.message || 'Signup failed');
      showToast(err.message || 'Signup failed', 'error');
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
          
          <h1 className="text-[32px] font-black text-gray-900 mb-3">Account Created!</h1>
          
          <p className="text-gray-500 font-medium mb-4">
            Please check your email for verification code.
          </p>
          <p className="text-gray-400 text-sm mb-8">
            Redirecting to verification page...
          </p>
          
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-[440px] flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="mb-8 p-3 bg-gray-900 rounded-xl shadow-lg">
          <Image src="/Protrack.svg" alt="ProTrack Logo" width={32} height={32} priority />
        </div>

        <div className="text-center mb-8">
          <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
            Complete Your Signup
          </h1>
          <p className="text-gray-500 font-medium">
            Create a password to activate your account
          </p>
        </div>

        {/* Show invitation code info */}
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
                <p className="text-xs text-green-600 mt-1">
                  Your invitation has been verified. Please set your password to continue.
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">
              Password <span className='text-red-500'>*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full p-4 pr-12 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all"
                required
                disabled={isLoading}
                suppressHydrationWarning
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                suppressHydrationWarning
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <p className="text-xs text-gray-400">Minimum 8 characters with uppercase, lowercase, number, and special character</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">
              Confirm Password <span className='text-red-500'>*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full p-4 pr-12 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all"
                required
                disabled={isLoading}
                suppressHydrationWarning
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                suppressHydrationWarning
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !invitationCode}
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-70 mt-6"
            suppressHydrationWarning
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              'Activate Account'
            )}
          </button>
        </form>

        <Link 
          href="/login" 
          className="mt-8 flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}