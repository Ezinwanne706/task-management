"use client";
import { useState } from 'react';
import { Mail, Send, Loader2 } from 'lucide-react';

export default function ContactForm({ onSend }: { onSend: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSend();
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-500">
      <div className="flex items-center gap-2 text-blue-600 mb-2">
        <Mail size={20} />
        <h3 className="font-bold text-gray-900 tracking-tight">Contact Us</h3>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">What can we help you with?</label>
        <select className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm">
          <option>Technical Issue</option>
          <option>Feature Request</option>
          <option>Other</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Message</label>
        <textarea 
          placeholder="How can we help you?" 
          rows={4}
          className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          required
        />
      </div>

      <button disabled={loading} className="bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all shadow-md w-full justify-center">
        {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
        Send Message
      </button>
    </form>
  );
}