/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle, CheckCircle2, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { signupStaff } from '@/actions/auth/signupStaff';
import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
import { verifyEmail } from '@/actions/auth/verifyEmail';

export default function CompleteSetupForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const invitationCode = (searchParams.get('code') || '').trim();

	const [step, setStep] = useState<'signup' | 'verify' | 'success'>('signup');
	const [isLoading, setIsLoading] = useState(false);
	const [isVerifyingLink, setIsVerifyingLink] = useState(true);
	
	const [userDisplayName, setUserDisplayName] = useState('');
	const [userEmail, setUserEmail] = useState(''); 
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [showPass, setShowPass] = useState(false);
	
	const [otp, setOtp] = useState(['', '', '', '', '', '']);
	const [timer, setTimer] = useState(60);
	const [canResend, setCanResend] = useState(false);
	const [generalError, setGeneralError] = useState('');
	const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

	useEffect(() => {
		async function init() {
			if (!invitationCode) {
				setGeneralError('No invitation code found.');
				setIsVerifyingLink(false);
				return;
			}
			try {
				const response = await fetch(`https://protrack-reporting.staging.redpay.africa/api/v1/user-invites/${invitationCode}`);
				const result = await response.json();
				if (result.status && result.data) {
					setUserDisplayName(`${result.data.firstName} ${result.data.lastName}`);
					setUserEmail(result.data.email);
				} else {
					setGeneralError('Invitation link is invalid.');
				}
			} catch {
				setGeneralError('Network error.');
			} finally {
				setIsVerifyingLink(false);
			}
		}
		init();
	}, [invitationCode]);

	useEffect(() => {
		let interval: NodeJS.Timeout;
		if (step === 'verify' && timer > 0) {
			interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
		} else if (timer === 0) {
			setCanResend(true);
		}
		return () => clearInterval(interval);
	}, [step, timer]);

	const handleSignup = async (e: React.FormEvent) => {
		e.preventDefault();
		setGeneralError('');
		setIsLoading(true);
		
		const res = await signupStaff(invitationCode, password, confirmPassword);
		
		if (res.status) {
			// Backend sends email automatically here
			setStep('verify');
			setTimer(60);
		} else {
			setGeneralError(res.message);
		}
		setIsLoading(false);
	};

	const handleResend = async () => {
		if (!canResend) return;
		try {
			await sendEmailVerification(userEmail);
			setTimer(60); setCanResend(false);
		} catch (err: any) {
			setGeneralError(err.message);
		}
	};

	const handleOtpVerify = async () => {
		setIsLoading(true);
		try {
			const res = await verifyEmail(userEmail, otp.join(''));
			if (res.status) setStep('success');
		} catch { setGeneralError("Invalid code."); }
		finally { setIsLoading(false); }
	};

	const handleOtpChange = (val: string, i: number) => {
		if (!/^\d*$/.test(val)) return;
		const newOtp = [...otp];
		newOtp[i] = val.substring(val.length - 1);
		setOtp(newOtp);
		if (val && i < 5) inputRefs.current[i + 1]?.focus();
	};

	if (isVerifyingLink) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

	if (step === 'success') return <div className="min-h-screen flex items-center justify-center text-center"><div><CheckCircle2 size={64} className="text-green-600 mx-auto" /><h1 className="text-2xl font-bold mt-4">Verified!</h1></div></div>;

	return (
		<div className="min-h-screen flex items-center justify-center p-6">
			<div className="w-full max-w-[440px]">
				<div className="text-center mb-8">
					<Image src="/Protrack.svg" alt="Logo" width={50} height={50} className="mx-auto mb-6" />
					<h2 className="text-2xl font-black">{step === 'signup' ? 'Complete Setup' : 'Verify Email'}</h2>
					<p className="text-gray-500 mt-2">{step === 'signup' ? `Hi ${userDisplayName}, set your password.` : `Enter code sent to ${userEmail}`}</p>
				</div>

				{generalError && (
					<div className="mb-4 p-4 bg-red-50 text-red-600 rounded-xl flex gap-2 text-sm border border-red-100">
						<AlertCircle size={18} className="shrink-0" />
						<span>{generalError}</span>
					</div>
				)}

				{step === 'signup' ? (
					<form onSubmit={handleSignup} className="space-y-4">
						<div className="relative">
							<input type={showPass ? "text" : "password"} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" required />
							<button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{showPass ? <EyeOff size={20} /> : <Eye size={20} />}</button>
						</div>
						<input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full p-4 border rounded-xl outline-none" required />
						<button disabled={isLoading} className="w-full bg-black text-white py-4 rounded-xl font-bold">{isLoading ? <Loader2 className="animate-spin mx-auto" /> : 'Create Account'}</button>
					</form>
				) : (
					<div className="space-y-6">
						<div className="flex gap-2 justify-center">
							{otp.map((d, i) => (
								<input key={i} ref={el => {inputRefs.current[i] = el}} maxLength={1} value={d} onChange={e => handleOtpChange(e.target.value, i)} className="w-12 h-14 border-2 text-center text-xl font-bold rounded-xl" />
							))}
						</div>
						<button onClick={handleOtpVerify} disabled={isLoading || otp.includes('')} className="w-full bg-black text-white py-4 rounded-xl font-bold">Verify</button>
						<div className="text-center">
							{canResend ? <button onClick={handleResend} className="font-bold flex items-center gap-2 mx-auto"><RotateCcw size={16}/> Resend</button> : <p className="text-gray-400">Resend in {timer}s</p>}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}