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
    const { showToast } = useToast();
    const searchParams = useSearchParams();
    
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isMounted, setIsMounted] = useState(false);

    // 1. Prevent Hydration mismatch by tracking mount status
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // 2. Handle side effects (Toast and LocalStorage)
    useEffect(() => {
        if (!isMounted) return;

        const verified = searchParams?.get('verified');
        if (verified === 'true') {
            showToast('Email verified! Please login.', 'success');
        }

        const accountCreated = searchParams?.get('account');
        if (accountCreated === 'created') {
            showToast('Account created! Please verify your email first.', 'info');
        }

        // Auto-fill from temp storage safely
        const tempEmail = localStorage.getItem('tempEmail');
        if (tempEmail) {
            setEmail(tempEmail);
            localStorage.removeItem('tempEmail');
        }
    }, [isMounted, searchParams, showToast]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Updated call to match loginUser(email, password) signature
            const response = await loginUser(email, password);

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

    // Render nothing or a simple loader until mounted to avoid hydration errors
    if (!isMounted) return null;

    return (
        <div className='min-h-screen flex items-center justify-center bg-white p-6 animate-in fade-in duration-700'>
            <div className='w-full max-w-[440px] flex flex-col items-center'>
                <div className='mb-8 p-3 bg-gray-900 rounded-xl shadow-lg shadow-gray-200'>
                    <div className='w-10 h-10 flex items-center justify-center'>
                        <Image src='/Protrack.svg' alt='ProTrack Logo' width={32} height={32} priority />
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
                        <AlertCircle size={16} className='mt-0.5 flex-shrink-0' />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className='w-full space-y-6'>
                    <div className='space-y-2'>
                        <label className='text-sm font-bold text-gray-900 ml-1'>Email</label>
                        <input
                            type='email'
                            placeholder='Enter your email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className='w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium'
                            required
                        />
                    </div>

                    <div className='space-y-2'>
                        <div className='flex justify-between items-center ml-1'>
                            <label className='text-sm font-bold text-gray-900'>Password</label>
                            <Link href='/forgot-password' className='text-xs font-bold text-blue-600 hover:text-blue-700'>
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
                    </div>

                    <button
                        type='submit'
                        disabled={isLoading}
                        className='w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 mt-4 disabled:opacity-70'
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