"use client";
import { useState, useEffect } from 'react';
import { CheckCircle, LifeBuoy } from 'lucide-react';
import FaqSection from './FaqSection';
import ContactForm from './ContactForm';

export default function SupportComponent() {
  const [toast, setToast] = useState({ show: false, msg: '' });

  const triggerToast = (msg: string) => setToast({ show: true, msg });

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast({ ...toast, show: false }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 relative">
      {/* TOASTER */}
      {toast.show && (
        <div className="fixed top-8 right-8 z-[100] flex items-center gap-3 bg-gray-900 text-white px-6 py-4 rounded-2xl shadow-2xl border border-white/10 animate-in fade-in slide-in-from-right-10 duration-500">
          <div className="bg-green-500 p-1 rounded-full"><CheckCircle size={18} className="text-white" /></div>
          <p className="text-sm font-semibold tracking-wide">{toast.msg}</p>
        </div>
      )}

      {/* Header Section */}
      <div className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-blue-100 text-blue-600 rounded-[1.5rem] shadow-sm shadow-blue-50">
            <LifeBuoy size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Support Center</h1>
            <p className="text-gray-500 text-sm font-medium">Everything you need to master your workflow.</p>
          </div>
        </div>
      </div>

      <div className="space-y-16">
        {/* Top Section: FAQs arranged 3 per row */}
        <section>
          <FaqSection />
        </section>

        {/* Bottom Section: Contact Form centered */}
        <section className="flex justify-center">
          <div className="w-full max-w-2xl bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Still have questions?</h2>
              <p className="text-sm text-gray-500 mt-2">Our support team typically responds within 2 hours.</p>
            </div>
            <ContactForm onSend={() => triggerToast("Message sent! We'll get back to you soon.")} />
          </div>
        </section>
      </div>
    </div>
  );
}