"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';

export default function Logout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    // Wait a moment for UI to update
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // Clear the accessToken cookie
    document.cookie = 'accessToken=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
    
    // Wait for cookie to clear
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    window.location.href = '/login';
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500">
      <div className="w-full max-w-md bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-black" />

        <div className="mb-6 flex justify-center">
          <div className="p-5 bg-gray-50 text-black rounded-4xl animate-pulse">
            <LogOut size={44} />
          </div>
        </div>

        <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          Confirm Logout
        </h1>
        <p className="text-gray-500 text-sm font-medium mb-10 leading-relaxed px-2">
          Are you sure you want to exit? You'll need to log back in to manage your tasks and projects.
        </p>

        <div className="space-y-3">
          <button 
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="w-full bg-black text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoggingOut ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Signing out...
              </>
            ) : (
              "Yes, Log me out"
            )}
          </button>

          <button 
            disabled={isLoggingOut}
            onClick={() => router.back()}
            className="w-full bg-gray-50 text-gray-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-all"
          >
            <ArrowLeft size={18} />
            Cancel
          </button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-gray-400">
          <AlertTriangle size={14} />
          <span className="text-[10px] uppercase font-bold tracking-widest">Secure Logout</span>
        </div>
      </div>
    </div>
  );
}