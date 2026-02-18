"use client";
import { useState, useEffect } from 'react';
import { Mail, Send, Loader2, AlertCircle, X } from 'lucide-react';

export default function ContactForm({ onSend }: { onSend: () => void }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorToast, setErrorToast] = useState({ show: false, msg: '' });

  useEffect(() => {
    if (errorToast.show) {
      const timer = setTimeout(() => setErrorToast({ show: false, msg: '' }), 4000);
      return () => clearTimeout(timer);
    }
  }, [errorToast]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      setErrorToast({ show: true, msg: "Please enter a message before sending." });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSend();
      setMessage(''); 
    }, 1500);
  };

  return (
    <div className="relative">
      {/* ERROR TOASTER */}
      {errorToast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-110 flex items-center gap-3 bg-red-600 text-white px-4 py-3 rounded-2xl shadow-2xl animate-in slide-in-from-top-4 duration-300">
          <AlertCircle size={18} />
          <p className="text-sm font-bold">{errorToast.msg}</p>
          <button onClick={() => setErrorToast({ show: false, msg: '' })} className="ml-2 hover:opacity-70">
            <X size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-500">
        <div className="flex items-center gap-2 text-blue-600 mb-2">
          <Mail size={20} />
          <h3 className="font-bold text-gray-900 tracking-tight">Contact Us</h3>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">What can we help you with?</label>
          <select className="w-full p-2.5 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 bg-white text-sm font-medium transition-all">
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
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={`w-full p-3 border rounded-2xl outline-none transition-all text-sm font-medium
              ${errorToast.show && !message ? 'border-red-500 ring-4 ring-red-50' : 'border-gray-200 focus:ring-4 focus:ring-blue-50'}`}
          />
        </div>

        <button 
          disabled={loading} 
          className="bg-[#1e1e1e] text-white px-8 py-3.5 rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-100 w-full justify-center font-bold disabled:opacity-70"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          Send Message
        </button>
      </form>
    </div>
  );
}