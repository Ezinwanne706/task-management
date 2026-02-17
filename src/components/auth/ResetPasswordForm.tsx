"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, ArrowLeft, Mail } from 'lucide-react';

export default function ResetPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    setIsSent(true);
  };

  if (isSent) {
    return (
      <div className="w-full max-w-[440px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-8 p-4 bg-blue-50 text-blue-600 rounded-2xl shadow-sm">
          <Mail size={32} />
        </div>
        <h1 className="text-[32px] font-black text-gray-900 mb-3">Check your email</h1>
        <p className="text-gray-500 font-medium mb-8">
          We sent a password reset link to <br />
          <span className="font-bold text-gray-900">{email}</span>
        </p>
        <button 
          onClick={() => setIsSent(false)}
          className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all"
        >
          Resend email
        </button>
        <Link href="/login" className="mt-6 flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={16} /> Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[440px] flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Logo */}
      <div className="mb-8 p-3 bg-gray-900 rounded-xl shadow-lg">
        <Image src="/Protrack.svg" alt="Logo" width={32} height={32} priority />
      </div>

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
          Forgot password?
        </h1>
        <p className="text-gray-500 font-medium tracking-tight">
          No worries, we’ll send you reset instructions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-900 ml-1">Email</label>
          <input 
            type="email" 
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-100 transition-all text-gray-800 font-medium"
            required
          />
        </div>

        <button 
          disabled={isLoading}
          type="submit"
          className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 disabled:opacity-70"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Reset Password"}
        </button>
      </form>

      <Link href="/login" className="mt-8 flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
        <ArrowLeft size={16} /> Back to Sign In
      </Link>
    </div>
  );
}