/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Mail, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import { forgotPassword } from '@/actions/auth/forgotPassword';
import { useToast } from '../ui/toast';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError('Email is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      console.log('📧 Sending forgot password request for:', email);
      
      const response = await forgotPassword(email);
      
      if (response.status) {
        setSuccess(true);
        setMessage(response.message || 'A 6-digit verification code has been sent to your email.');
        showToast('Verification code sent!', 'success');
      } else {
        throw new Error(response.message || 'Failed to send reset instructions');
      }
    } catch (err: any) {
      console.error('❌ Forgot password error:', err);
      setError(err.message || 'Failed to send reset instructions');
      showToast(err.message || 'Failed to send reset instructions', 'error');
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
          
          <h1 className="text-[32px] font-black text-gray-900 mb-3">Check Your Email</h1>
          
          <p className="text-gray-500 font-medium mb-4">
            We&apos;ve sent a 6-digit verification code to:
          </p>
          <p className="font-bold text-gray-900 mb-6 bg-gray-50 p-3 rounded-xl break-all">
            {email}
          </p>
          
          <div className="w-full mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl text-left">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <KeyRound size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-800">What to do next:</p>
                <ol className="text-xs text-blue-700 mt-2 space-y-1 list-decimal list-inside">
                  <li>Open your email inbox</li>
                  <li>Copy the 6-digit code</li>
                  <li>Go to the reset password page</li>
                  <li>Enter your email and the code to set a new password</li>
                </ol>
              </div>
            </div>
          </div>
          
          <div className="space-y-3 w-full">
            <Link 
              href="/reset-password" 
              className="block w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all text-center"
            >
              Go to Reset Password
            </Link>
            
            <button
              onClick={() => {
                setSuccess(false);
                setEmail('');
                setMessage('');
              }}
              className="w-full text-gray-500 hover:text-gray-700 transition-colors py-2 text-sm"
            >
              Send to Another Email
            </button>
            
            <Link 
              href="/login" 
              className="block w-full text-center text-gray-500 hover:text-gray-900 transition-colors py-2 text-sm"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-[440px] flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Logo */}
        <div className="mb-8 p-3 bg-gray-900 rounded-xl shadow-lg">
          <Image src="/Protrack.svg" alt="ProTrack Logo" width={32} height={32} priority />
        </div>

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
            Forgot password?
          </h1>
          <p className="text-gray-500 font-medium tracking-tight">
            Enter your email and we&apos;ll send you a verification code
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 focus:ring-4 focus:ring-gray-100 transition-all"
                required
                disabled={isLoading}
                suppressHydrationWarning
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Sending Code...
              </>
            ) : (
              'Send Verification Code'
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