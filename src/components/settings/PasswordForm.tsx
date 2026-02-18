"use client";
import { useState } from 'react';
import { ShieldCheck, Loader2 } from 'lucide-react';

interface PasswordFormProps {
  onSave: () => void;
}

export default function PasswordForm({ onSave }: PasswordFormProps) {
  const [loading, setLoading] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
      onSave();
    }, 1500);
  };

  return (
    <form onSubmit={handleUpdate} className="space-y-4 max-w-md animate-in fade-in duration-500">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Current Password</label>
        <input type="password" relaxation-placeholder="••••••••" className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">New Password</label>
        <input type="password" relaxation-placeholder="••••••••" className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
        <input type="password" relaxation-placeholder="••••••••" className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
      </div>

      <button disabled={loading} className="bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all shadow-md">
        {loading ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
        Update Password
      </button>
    </form>
  );
}