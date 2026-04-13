/* eslint-disable @typescript-eslint/no-explicit-any */
 
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { loginUser } from '@/actions/auth/login';
import { setOrganizationId } from '@/utils/client-storage';
import { useToast } from '@/components/ui/toast';
import jwt from 'jsonwebtoken';

export default function LoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      console.log('🚀 Logging in with:', email);
      
      const response = await loginUser(email, password);
      
      console.log('✅ Login response:', response);
      
      if (response.status) {
        // Get the token from cookies (set by loginUser)
        // Decode it to get user info
        const token = document.cookie.match(/accessToken=([^;]+)/)?.[1];
        
        if (token) {
          const decoded: any = jwt.decode(token);
          console.log('📦 Decoded token:', decoded);
          
          // Extract user information from token
          let fullName = '';
          let role = '';
          let organizationId = '';
          
          // Try multiple possible field names from the token
          if (decoded?.userName && Array.isArray(decoded.userName)) {
            // Token has userName as array: ['email', 'Full Name']
            fullName = decoded.userName[1] || decoded.userName[0]?.split('@')[0] || 'User';
          } else if (decoded?.fullName) {
            fullName = decoded.fullName;
          } else if (decoded?.name) {
            fullName = decoded.name;
          } else {
            // Fallback to email
            fullName = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (char: string) => char.toUpperCase());
          }
          
          // Extract role
          if (decoded?.userRole && Array.isArray(decoded.userRole)) {
            role = decoded.userRole[1] || decoded.userRole[0] || 'Management';
          } else if (decoded?.role) {
            role = decoded.role;
          } else if (decoded?.roleName) {
            role = decoded.roleName;
          } else {
            role = 'Management';
          }
          
          // Extract organization ID
          if (decoded?.organizationId) {
            organizationId = decoded.organizationId;
          } else if (decoded?.orgId) {
            organizationId = decoded.orgId;
          } else {
            // Use the known org ID for invite
            organizationId = 'OR-ASK0241SCP0HTF';
          }
          
          // Store user data in localStorage
          const userData = {
            fullName: fullName,
            role: role,
            email: decoded?.userEmail || decoded?.email || email,
            organizationId: organizationId,
          };
          
          localStorage.setItem('userData', JSON.stringify(userData));
          localStorage.setItem('userName', fullName);
          localStorage.setItem('userRole', role);
          localStorage.setItem('userEmail', decoded?.userEmail || decoded?.email || email);
          localStorage.setItem('organizationId', organizationId);
          
          // Also set organization ID in cookie
          setOrganizationId(organizationId);
          
          console.log('✅ User data stored:', userData);
        }
        
        showToast(`Welcome back! You have successfully logged in.`, 'success');
        
        // Check if user has an organization (for first time setup)
        // For now, redirect to dashboard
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
        {/* Logo Section */}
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
              className='w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium'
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
      </div>
    </div>
  );
}