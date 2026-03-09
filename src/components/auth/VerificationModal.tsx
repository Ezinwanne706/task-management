"use client";

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { X, Loader2 } from 'lucide-react';

interface VerificationModalProps {
  email: string;
  isLoading: boolean;
  onVerify: () => void;
  onClose: () => void;
}

export default function VerificationModal({ email, isLoading, onVerify, onClose }: VerificationModalProps) {
  const [otp, setOtp] = useState(['', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return; 

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
  

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-10 relative animate-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute right-8 top-8 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-6 p-2 bg-gray-900 rounded-xl shadow-lg">
            <Image src="/Protrack.svg" alt="Logo" width={32} height={32} />
          </div>

          <h2 className="text-2xl font-black text-gray-900 mb-2">Enter Verification Code</h2>
          <p className="text-sm text-gray-500 mb-8 max-w-75">
            We’ve sent a code to <span className="font-bold text-gray-700">{email}</span>
          </p>

          {/* OTP Input Circles */}
          <div className="flex gap-3 mb-8">
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                ref={(el) => { inputRefs.current[i] = el; }}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className={`w-14 h-14 rounded-full border-2 text-center text-xl font-bold transition-all outline-none
                  ${digit !== '' 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'border-gray-200 text-gray-900 focus:border-blue-600 focus:ring-4 focus:ring-blue-50'
                  }`}
              />
            ))}
          </div>

          {/* <p className="text-sm text-gray-500 mb-8">
            Didn’t get a code? <button className="text-blue-600 font-bold hover:underline">Click to resend</button>
          </p> */}

          <button 
            onClick={onVerify}
            disabled={isLoading || otp.some(v => v === '')} 
            className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
}