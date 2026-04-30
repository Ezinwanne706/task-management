/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { loginUser } from '@/actions/auth/login';
import { useToast } from '@/components/ui/toast';

export default function LoginForm() {
    const router = useRouter();
    const { showToast } = useToast();
    const searchParams = useSearchParams();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Password validation states
    const hasMinLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    // Button should only be enabled when both email and password are valid
    const isFormValid = useMemo(() => {
        const emailValid = email.trim().length > 0 && email.includes('@');
        const passwordValid = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;
        return emailValid && passwordValid;
    }, [email, hasMinLength, hasUpperCase, hasLowerCase, hasNumber]);

    useEffect(() => {
        const verified = searchParams?.get('verified');
        if (verified === 'true') {
            showToast('Email verified! Please login.', 'success');
        }

        const accountCreated = searchParams?.get('account');
        if (accountCreated === 'created') {
            showToast('Account created! Please verify your email first.', 'info');
        }

        const tempEmail = localStorage.getItem('tempEmail');
        if (tempEmail) {
            setEmail(tempEmail);
            localStorage.removeItem('tempEmail');
        }
    }, [searchParams, showToast]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await loginUser({ email, password });
            showToast(response.message || 'You have successfully logged in.', 'success');
            router.push('/dashboard');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'An unexpected error occurred';
            setError(message);
            showToast(message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='min-h-screen flex items-center justify-center bg-white p-6 animate-in fade-in duration-700'>
            <div className='w-full max-w-110 flex flex-col items-center'>
                {/* Logo */}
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
                        <AlertCircle size={16} className='mt-0.5 shrink-0' />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className='w-full space-y-6'>
                    {/* Email Field */}
                    <div className='space-y-2'>
                        <label className='text-sm font-bold text-gray-900 ml-1'>
                            Email
                        </label>
                        <input
                            type='email'
                            placeholder='Enter your email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className='w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium'
                            required
                        />
                    </div>

                    {/* Password Field */}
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
                            />
                            <button
                                type='button'
                                onClick={() => setShowPassword(!showPassword)}
                                className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors'
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>

                        {/* Password Requirements */}
                        {password.length > 0 && (
                            <div className="text-xs space-y-1 mt-3 ml-1">
                                <p className={`flex items-center gap-1 ${hasMinLength ? 'text-green-600' : 'text-gray-400'}`}>
                                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasMinLength ? 'bg-green-600' : 'bg-gray-400'}`}></span>
                                    At least 8 characters
                                </p>
                                <p className={`flex items-center gap-1 ${hasUpperCase ? 'text-green-600' : 'text-gray-400'}`}>
                                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasUpperCase ? 'bg-green-600' : 'bg-gray-400'}`}></span>
                                    One uppercase letter
                                </p>
                                <p className={`flex items-center gap-1 ${hasLowerCase ? 'text-green-600' : 'text-gray-400'}`}>
                                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasLowerCase ? 'bg-green-600' : 'bg-gray-400'}`}></span>
                                    One lowercase letter
                                </p>
                                <p className={`flex items-center gap-1 ${hasNumber ? 'text-green-600' : 'text-gray-400'}`}>
                                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasNumber ? 'bg-green-600' : 'bg-gray-400'}`}></span>
                                    One number
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Sign In Button */}
                    <button
                        type='submit'
                        disabled={!isFormValid || isLoading}
                        className='w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 mt-4 disabled:opacity-70 disabled:cursor-not-allowed'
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