/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { signupStaff } from '@/actions/auth/signupStaff';
import { verifyEmail } from '@/actions/auth/verifyEmail';
import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
import Image from 'next/image';

export default function SignupForm() {
	const router = useRouter();
	const searchParams = useSearchParams();

	// --- STATE ---
	const [step, setStep] = useState<'signup' | 'otp' | 'success'>('signup');
	const [invitationCode, setInvitationCode] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');

	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	const [otp, setOtp] = useState(['', '', '', '', '', '']);
	const [timer, setTimer] = useState(60);
	const [isLoading, setIsLoading] = useState(false);
	const [generalError, setGeneralError] = useState('');
	const [otpError, setOtpError] = useState('');

	const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

	// --- EFFECTS ---
	useEffect(() => {
		const code = searchParams.get('code');
		if (code) setInvitationCode(code.trim().toUpperCase());
	}, [searchParams]);

	useEffect(() => {
		let interval: NodeJS.Timeout;
		if (step === 'otp' && timer > 0) {
			interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
		}
		return () => clearInterval(interval);
	}, [step, timer]);

	// --- HANDLERS ---
	const handleSignUpSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isLoading) return;
		setIsLoading(true);
		setGeneralError('');

		try {
			const response = await signupStaff(
				invitationCode,
				password,
				confirmPassword,
			);

			if (response.status) {
				// We look for the email in the structured data we just built in the action
				const userEmail = response.data?.email;

				if (userEmail) {
					setEmail(userEmail); // Now email is set, so the OTP button will work!
					setStep('otp');
					setTimer(60);
				} else {
					// Safety fallback if no email is found anywhere
					setGeneralError(
						"Account verified, but we couldn't detect your email. Please try again or contact support.",
					);
				}
			} else {
				setGeneralError(
					response.message || 'Invitation is invalid or has expired.',
				);
			}
		} catch (err: any) {
			setGeneralError('An unexpected error occurred.');
		} finally {
			setIsLoading(false);
		}
	};

	const handleVerifyOtp = async () => {
		// If email is missing, the button shouldn't work
		if (isLoading || !email) {
			setOtpError('Email session lost. Please refresh and try again.');
			return;
		}

		setIsLoading(true);
		setOtpError('');
		try {
			const response = await verifyEmail(email, otp.join(''));
			if (response.status) {
				setStep('success');
				setTimeout(() => router.push('/login'), 3000);
			} else {
				setOtpError(response.message || 'Invalid code');
			}
		} catch (err) {
			setOtpError('Verification failed.');
		} finally {
			setIsLoading(false);
		}
	};

	const handleResendOtp = async () => {
		if (timer > 0 || !email) return;
		setOtpError('');
		try {
			const res = await sendEmailVerification(email);
			if (res.status) {
				setTimer(60);
				// Optionally show a success message here
			} else {
				setOtpError(res.message || 'Failed to resend code');
			}
		} catch (err) {
			setOtpError('Error resending code');
		}
	};

	// --- RENDER HELPERS ---
	if (step === 'success') {
		return (
			<div className='flex items-center justify-center bg-white p-6 text-center'>
				<div>
					<CheckCircle2 className='w-16 h-16 text-green-500 mx-auto mb-4' />
					<h1 className='text-2xl font-black mb-2'>Setup Complete!</h1>
					<p className='text-gray-500'>Redirecting to login...</p>
				</div>
			</div>
		);
	}

	if (step === 'otp') {
		return (
			<div className='min-h-screen flex items-center justify-center bg-white p-6'>
				<div className='w-full max-w-[440px] text-center'>
					<h1 className='text-2xl font-black mb-4'>Verify Email</h1>
					<p className='mb-6 text-gray-500 text-sm'>
						Enter code sent to <b className='text-black'>{email}</b>
					</p>
					{otpError && (
						<p className='text-red-500 mb-4 text-xs font-bold'>{otpError}</p>
					)}
					<div className='flex gap-2 justify-center mb-8'>
						{otp.map((digit, i) => (
							<input
								key={i}
								ref={(el) => {
									inputRefs.current[i] = el;
								}}
								type='text'
								maxLength={1}
								value={digit}
								onChange={(e) => {
									const val = e.target.value;
									if (!/^\d*$/.test(val)) return;
									const newOtp = [...otp];
									newOtp[i] = val;
									setOtp(newOtp);
									if (val && i < 5) inputRefs.current[i + 1]?.focus();
								}}
								onKeyDown={(e) => {
									if (e.key === 'Backspace' && !otp[i] && i > 0)
										inputRefs.current[i - 1]?.focus();
								}}
								className='w-12 h-14 border-2 rounded-xl text-center text-xl font-bold focus:border-black outline-none transition-all'
								suppressHydrationWarning
							/>
						))}
					</div>
					<button
						onClick={() => {
							handleVerifyOtp();
						}}
						disabled={isLoading || otp.join('').length < 6}
						className='w-full bg-black text-white py-4 rounded-2xl font-bold hover:opacity-90 disabled:opacity-50 mb-6 transition-all'
						suppressHydrationWarning
					>
						{isLoading ? (
							<Loader2
								className='animate-spin mx-auto'
								size={24}
							/>
						) : (
							'Verify Code'
						)}
					</button>
					<div className='text-sm font-medium'>
						{timer > 0 ? (
							<p className='text-gray-400'>
								Resend code in{' '}
								<span className='text-black font-bold'>{timer}s</span>
							</p>
						) : (
							<button
								type='button'
								onClick={handleResendOtp}
								className='text-black font-bold underline underline-offset-4 hover:text-gray-700'
								suppressHydrationWarning
							>
								Click here to resend
							</button>
						)}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className='flex flex-col items-center justify-center bg-hsl(111, 73%, 25%) p-6'>
			<Image
				src='/Protrack.svg'
				alt='ProTrack Logo'
				width={40}
				height={40}
				priority
			/>
			<form
				onSubmit={handleSignUpSubmit}
				className='w-full max-w-[440px]'
			>
				<h1 className='text-2xl font-black mb-2 text-center'>
					Complete Your Setup
				</h1>
				<p className='text-gray-500 mb-8 text-center text-sm font-medium'>
					Set your password to activate your account
				</p>

				{generalError && (
					<div className='mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100'>
						{generalError}
					</div>
				)}

				<div className='space-y-6'>
					<div className='relative'>
						<label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2'>
							Password
						</label>
						<div className='relative'>
							<input
								type={showPassword ? 'text' : 'password'}
								required
								placeholder='••••••••'
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								className='w-full border-2 border-gray-100 p-4 pr-12 rounded-2xl focus:border-black outline-none font-medium transition-all'
								suppressHydrationWarning
							/>
							<button
								type='button'
								onClick={() => setShowPassword(!showPassword)}
								className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black'
								suppressHydrationWarning
							>
								{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
							</button>
						</div>
					</div>

					<div className='relative'>
						<label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2'>
							Confirm Password
						</label>
						<div className='relative'>
							<input
								type={showConfirmPassword ? 'text' : 'password'}
								required
								placeholder='••••••••'
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								className='w-full border-2 border-gray-100 p-4 pr-12 rounded-2xl focus:border-black outline-none font-medium transition-all'
								suppressHydrationWarning
							/>
							<button
								type='button'
								onClick={() => setShowConfirmPassword(!showConfirmPassword)}
								className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black'
								suppressHydrationWarning
							>
								{showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
							</button>
						</div>
					</div>
				</div>

				<button
					type='submit'
					disabled={isLoading}
					className='w-full bg-black text-white py-4 rounded-2xl font-bold mt-8 hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-black/5'
					suppressHydrationWarning
				>
					{isLoading ? (
						<Loader2
							className='animate-spin mx-auto'
							size={24}
						/>
					) : (
						'Create Account'
					)}
				</button>
			</form>
		</div>
	);
}
