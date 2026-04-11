/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { loginUser } from '@/actions/auth/login';
import { useToast } from '@/components/ui/toast';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const verified = searchParams.get('verified');
    if (verified === 'true') {
      showToast('Email verified! Please login.', 'success');
    }
    
    const accountCreated = searchParams.get('account');
    if (accountCreated === 'created') {
      showToast('Account created! Please verify your email first.', 'info');
    }
    
    // Auto-fill email from temp storage
    const tempEmail = localStorage.getItem('tempEmail');
    const tempPassword = localStorage.getItem('tempPassword');
    
    if (tempEmail) {
      setEmail(tempEmail);
      if (tempPassword) {
        setPassword(tempPassword);
      }
    }
  }, [searchParams, showToast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      console.log('🚀 Logging in with:', email);
      
      const response = await loginUser(email, password);
      
      console.log('✅ Login response:', response);
      
      // ✅ Show success toast on successful login
      showToast(`Welcome back! You have successfully logged in.`, 'success');
      
      // Clear temp credentials after successful login
      localStorage.removeItem('tempEmail');
      localStorage.removeItem('tempPassword');
      localStorage.removeItem('pendingVerificationEmail');
      
      // Check if user has an organization
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const hasOrganization = userData.organizationId;
      
      if (!hasOrganization) {
        // First time login, need to create organization
        router.push('/dashboard');
      } else {
        // Normal login - go to dashboard
        router.push('/dashboard');
      }
      
    } catch (err: any) {
      console.error('❌ Login error:', err);
      setError(err.message || 'Invalid email or password');
      showToast(err.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-white p-6 animate-in fade-in duration-700'>
      <div className='w-full max-w-[440px] flex flex-col items-center'>
        <div className='mb-8 p-3 bg-gray-900 rounded-xl shadow-lg shadow-gray-200'>
          <div className='w-10 h-10 flex items-center justify-center'>
            <Image
              src='/Protrack.svg'
              alt='ProTrack Logo'
              width={32}
              height={32}
              priority
            />
          </div>
        </div>

        <div className='text-center w-full mb-10'>
          <h1 className='text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3'>
            Welcome Back to ProTrack!
          </h1>
          <p className='text-gray-500 font-medium tracking-tight'>
            Please enter your details to sign in.
          </p>
        </div>

        {error && (
          <div className='w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className='w-full space-y-6'>
          <div className='space-y-2'>
            <label className='text-sm font-bold text-gray-900 ml-1'>
              Email
            </label>
            <input
              type='email'
              placeholder='onyekachi.ngwobia@redtechlimited.com'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full p-4 bg-gray-50 border border-#61444400 rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium'
              required
              suppressHydrationWarning
            />
          </div>

          <div className='space-y-2'>
            <div className='flex justify-between items-center ml-1'>
              <label className='text-sm font-bold text-gray-900'>
                Password
              </label>
              <Link
                href='/forgot-password'
                className='text-xs font-bold text-blue-600 hover:text-blue-700'
              >
                Forgot password?
              </Link>
            </div>
            <div className='relative'>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder='Enter your password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className='w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12'
                required
                suppressHydrationWarning
              />
              <button
                type='button'
                onClick={() => setShowPassword(!showPassword)}
                className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors'
                suppressHydrationWarning
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type='submit'
            disabled={isLoading}
            className='w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 mt-4 disabled:opacity-70 disabled:cursor-not-allowed'
            suppressHydrationWarning
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className='animate-spin' />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
        
        {/* <p className='mt-8 text-sm font-bold text-gray-500'>
          Don't have an account?{' '}
          <Link href='/create-account' className='text-blue-600 hover:underline'>
            Create Account
          </Link>
        </p> */}
      </div>
    </div>
  );
}