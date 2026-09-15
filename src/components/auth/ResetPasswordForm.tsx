/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
 
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, KeyRound, ArrowLeft } from 'lucide-react';
import { resetPassword } from '@/actions/auth/resetPassword';
import { forgotPassword } from '@/actions/auth/forgotPassword';
import { useToast } from '@/components/ui/toast';

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Resend timer state
  const [resendTimer, setResendTimer] = useState(0);
  const [isResending, setIsResending] = useState(false);

  // Pre-fill email from URL
  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit verification code');
      return;
    }

    if (!newPassword) {
      setError('Please enter a new password');
      return;
    }

    if (!confirmPassword) {
      setError('Please confirm your password');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, and numbers');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // FIXED: Pass confirmPassword as third parameter
      const response = await resetPassword(email, newPassword, confirmPassword, otp);

      if (response.status) {
        setSuccess(true);
        showToast(response.message || 'Password reset successful!', 'success');

        setTimeout(() => {
          router.push('/login?reset=success');
        }, 1800);
      } else {
        throw new Error(response.message || 'Password reset failed');
      }
    } catch (err: any) {
      console.error('❌ Reset password error:', err);
      setError(err.message || 'Failed to reset password');
      showToast(err.message || 'Failed to reset password', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Resend Code Handler
  const handleResendCode = async () => {
    if (!email || resendTimer > 0) return;

    setIsResending(true);
    setError('');

    try {
      const response = await forgotPassword(email);

      if (response.status) {
        setResendTimer(60); // Start 60-second countdown
        showToast('New verification code sent!', 'success');
      } else {
        throw new Error(response.message || 'Failed to resend code');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
      showToast(err.message || 'Failed to resend code', 'error');
    } finally {
      setIsResending(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-110 flex flex-col items-center text-center">
          <div className="mb-6 p-4 bg-green-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          <h1 className="text-[32px] font-black text-gray-900 mb-3">Password Reset!</h1>
          <p className="text-gray-500 font-medium mb-8">Your password has been successfully reset.</p>

          <Link
            href="/login"
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all text-center"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-110 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Logo */}
        <div className="mb-8 p-3 bg-gray-900 rounded-xl shadow-lg">
          <Image src="/Protrack.svg" alt="ProTrack Logo" width={32} height={32} priority />
        </div>

        <div className="text-center mb-8">
          <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
            Reset Password
          </h1>
          <p className="text-gray-500 font-medium tracking-tight">
            Enter the verification code sent to your email
          </p>
        </div>

        {/* Instructions */}
        <div className="w-full mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <KeyRound size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-800">Check your email</p>
              <p className="text-xs text-blue-600 mt-1">
                We&apos;ve sent a 6-digit verification code to your email.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {/* Email - Pre-filled and Read-only */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              readOnly
              className="w-full p-4 bg-gray-100 border border-gray-300 rounded-2xl text-gray-600 cursor-not-allowed"
            />
          </div>

          {/* OTP */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">
              Verification Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit code"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all text-center text-2xl tracking-widest font-mono"
              required
              maxLength={6}
              disabled={isLoading}
            />
          </div>

          {/* New Password */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create new password"
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all pr-12"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all pr-12"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 mt-4 disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Resetting Password...
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </form>

        {/* Resend Code Section */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resendTimer > 0 || isResending || !email}
            className="text-blue-600 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors"
          >
            {isResending
              ? 'Sending new code...'
              : resendTimer > 0
                ? `Resend code in ${resendTimer}s`
                : 'Resend verification code'}
          </button>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/login"
            className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}