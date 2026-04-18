'use client';

import React, { useState } from 'react';
import { 
  Building2, ArrowRight, Loader2, X, Briefcase, 
  User, Mail, Phone, CheckCircle2, ShieldCheck 
} from 'lucide-react';
import { useToast } from '../ui/toast'; 
import { signupOrganization } from '@/actions/auth/organisationSignUp'; 

interface CreateOrganizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CreateOrganizationModal = ({ isOpen, onClose, onSuccess }: CreateOrganizationModalProps) => {
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    businessName: '',
    adminFirstName: '',
    adminLastName: '',
    contactEmail: '',
    contactPhone: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await signupOrganization({
        businessName: formData.businessName,
        adminName: formData.adminFirstName, 
        adminLastName: formData.adminLastName,
        contactEmail: formData.contactEmail,
        contactPhoneNumber: formData.contactPhone, 
      });
      
      showToast("Organization established successfully", "success");
      setIsSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
        setIsSuccess(false);
        setFormData({
          businessName: '',
          adminFirstName: '',
          adminLastName: '',
          contactEmail: '',
          contactPhone: '',
        });
      }, 2500);

    } catch (error: any) {
      showToast(error.message || "Registration failed. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 relative">
        
        <button 
          onClick={onClose}
          className="absolute right-8 top-8 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
        >
          <X size={24} className="text-gray-400" />
        </button>

        {isSuccess ? (
          <div className="p-16 text-center space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto border-4 border-green-100">
              <CheckCircle2 size={48} className="text-green-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Organization Created!</h2>
              <p className="text-gray-500 font-medium italic">Setting up your secure workspace...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="p-10 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-3 bg-gray-900 rounded-2xl shadow-lg">
                  <Building2 size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Create Organization</h1>
                  <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">Register a New Organisation</p>
                </div>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-8"> 
              {/* Business Name */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                  <Briefcase size={14} /> Business Name
                </label>
                <input 
                  type="text" name="businessName" required 
                  value={formData.businessName} onChange={handleChange}
                  placeholder="e.g. Redtech" 
                  className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl focus:border-black outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300" 
                />
              </div>

              {/* Admin Names */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                    <User size={14} /> Admin First Name
                  </label>
                  <input 
                    type="text" name="adminFirstName" required 
                    value={formData.adminFirstName} onChange={handleChange}
                    placeholder="John" 
                    className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl focus:border-black outline-none transition-all font-bold text-gray-900" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                     Last Name
                  </label>
                  <input 
                    type="text" name="adminLastName" required 
                    value={formData.adminLastName} onChange={handleChange}
                    placeholder="Doe" 
                    className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl focus:border-black outline-none transition-all font-bold text-gray-900" 
                  />
                </div>
              </div>

              {/* Contact Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                    <Mail size={14} /> Contact Email
                  </label>
                  <input 
                    type="email" name="contactEmail" required 
                    value={formData.contactEmail} onChange={handleChange}
                    placeholder="admin@business.com" 
                    className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl focus:border-black outline-none transition-all font-bold text-gray-900" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                    <Phone size={14} /> Phone Number
                  </label>
                  <input 
                    type="tel" name="contactPhone" required 
                    value={formData.contactPhone} onChange={handleChange}
                    placeholder="+234..." 
                    className="w-full px-6 py-4 border-2 border-gray-100 rounded-2xl focus:border-black outline-none transition-all font-bold text-gray-900" 
                  />
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex items-center gap-2 text-gray-400">
                  <ShieldCheck size={18} />
                  <span className="text-[10px] font-black uppercase tracking-tighter">Secure Registration</span>
                </div>
                <div className="flex items-center gap-6">
                  <button 
                    type="button" 
                    onClick={onClose} 
                    className="text-sm font-black text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-widest"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="px-10 py-4 bg-black text-white rounded-2xl font-black flex items-center gap-3 shadow-xl hover:bg-gray-800 transition-all active:scale-95 disabled:bg-gray-300 uppercase tracking-widest text-xs"
                  >
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : (
                      <>Initialize <ArrowRight size={18} /></>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateOrganizationModal;