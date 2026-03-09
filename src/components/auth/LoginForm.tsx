"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
   
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    setIsLoading(false);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6 animate-in fade-in duration-700">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        
        {/* Logo Section */}
        <div className="mb-8 p-3 bg-gray-900 rounded-xl shadow-lg shadow-gray-200">
  <div className="w-10 h-10 flex items-center justify-center">
    {/* Your actual SVG file from the public folder */}
    <Image 
      src="/Protrack.svg" 
      alt="ProTrack Logo" 
      width={32} 
      height={32} 
      priority 
    />
  </div>
</div>

        <div className="text-center w-fullk mb-10">
          <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
            Welcome Back to ProTrack!
          </h1>
          <p className="text-gray-500 font-medium tracking-tight">
            Please enter your details to sign in.
          </p>
        </div>

        <form onSubmit={handleLogin} className="w-full space-y-6">
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Email</label>
            <input 
              type="email" 
              placeholder="graceayanu@redtechlimited.com"
              className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-sm font-bold text-gray-900">Password</label>
              <Link href="/forgot-password"
               className="text-xs font-bold text-blue-600 hover:text-blue-700">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter your password"
                minLength={8}
                pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                title="Must contain at least 8 characters, including one uppercase, one lowercase, and one number."
                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Sign In Button */}
          <button 
            disabled={isLoading}
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200 mt-4 disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-8 text-sm font-bold text-gray-500">
          Don't have an account? <Link href="/register" className="text-blue-600 hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}