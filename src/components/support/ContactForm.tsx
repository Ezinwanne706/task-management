"use client";
import { useState, useEffect } from 'react';
import { Mail, Send, Loader2, AlertCircle, X, CheckCircle2, ChevronDown } from 'lucide-react';

export default function ContactForm({ onSend }: { onSend: () => void }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Technical Issue');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorToast, setErrorToast] = useState({ show: false, msg: '' });

  useEffect(() => {
    if (errorToast.show) {
      const timer = setTimeout(() => setErrorToast({ show: false, msg: '' }), 4000);
      return () => clearTimeout(timer);
    }
  }, [errorToast.show]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      setErrorToast({ show: true, msg: "Please enter a message before sending." });
      return;
    }

    setLoading(true);
    setStatus('idle');

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      setStatus('success');
      setMessage(''); 
      onSend(); 
      
      // Reset button after 3 seconds
      setTimeout(() => setStatus('idle'), 3000);

    } catch (err) {
      setErrorToast({ show: true, msg: "Failed to connect to server. Try again." });
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* ERROR TOASTER */}
      {errorToast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 bg-red-600 text-white px-4 py-3 rounded-2xl shadow-2xl animate-in slide-in-from-top-4 duration-300">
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

        {/* DROPDOWN MENU */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">What can we help you with?</label>
          <div className="relative">
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 bg-white text-sm font-medium transition-all appearance-none cursor-pointer"
            >
              <option>Technical Issue</option>
              <option>Feature Request</option>
              <option>General Inquiry</option>
              <option>Other</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>
        </div>

        {/* MESSAGE AREA */}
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

        {/* SUBMIT BUTTON */}
        <button 
          type="submit"
          disabled={loading || status === 'success'} 
          className={`w-full px-8 py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl font-bold text-white
            ${status === 'success' ? 'bg-green-600' : 'bg-[#1e1e1e] hover:bg-black'} 
            ${loading ? 'opacity-80 cursor-wait' : 'opacity-100'}`}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Sending...</span>
            </>
          ) : status === 'success' ? (
            <>
              <CheckCircle2 size={18} />
              <span>Message Sent!</span>
            </>
          ) : (
            <>
              <Send size={18} />
              <span>Send Message</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}