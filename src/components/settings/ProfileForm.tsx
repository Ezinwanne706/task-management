"use client";
import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';

interface ProfileFormProps {
  onSave: () => void;
}

export default function ProfileForm({ onSave }: ProfileFormProps) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API Call
    setTimeout(() => {
      setLoading(false);
      onSave(); 
    }, 1500); 
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">First Name</label>
          <input type="text" placeholder='e.g. John' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Last Name</label>
          <input type="text" placeholder='e.g. Doe' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Email Address</label>
        <input type="email" placeholder='emmanuel@redtechlimited.com' className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
      </div>

      <button disabled={loading} className="bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
        {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
        Save Profile
      </button>
    </form>
  );
}