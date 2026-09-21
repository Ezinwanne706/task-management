"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  ArrowRight,
  Loader2,
  X,
  Briefcase,
  User,
  Mail,
  Phone,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { signupOrganization } from "@/actions/auth/organisationSignUp";

interface CreateOrganizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const inputClass =
  "w-full rounded-xl border-2 border-gray-100 px-4 py-3 text-sm font-bold text-gray-900 outline-none transition-all placeholder:text-gray-300 focus:border-black sm:rounded-2xl sm:px-6 sm:py-4 sm:text-base";

const labelClass =
  "ml-0.5 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 sm:text-xs";

const CreateOrganizationModal = ({
  isOpen,
  onClose,
  onSuccess,
}: CreateOrganizationModalProps) => {
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    businessName: "",
    adminFirstName: "",
    adminLastName: "",
    contactEmail: "",
    contactPhone: "",
  });

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      businessName: "",
      adminFirstName: "",
      adminLastName: "",
      contactEmail: "",
      contactPhone: "",
    });
    setIsSuccess(false);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
    resetForm();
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
        onSuccess?.();
        onClose();
        resetForm();
      }, 2500);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      showToast(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-org-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {/*
        Mobile: bottom sheet style, full width, max height 92vh + scroll
        sm+: centered card, max-w-2xl
      */}
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-[2rem] md:rounded-[2.5rem]">
        <button
          type="button"
          onClick={handleClose}
          disabled={isSubmitting}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 rounded-full p-2 transition-colors hover:bg-gray-100 disabled:opacity-50 sm:right-6 sm:top-6"
        >
          <X size={20} className="text-gray-400 sm:h-6 sm:w-6" />
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {isSuccess ? (
            <div className="space-y-4 px-6 py-12 text-center sm:space-y-6 sm:p-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-4 border-green-100 bg-green-50 sm:h-24 sm:w-24">
                <CheckCircle2
                  size={36}
                  className="text-green-600 sm:h-12 sm:w-12"
                />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black tracking-tight text-gray-900 sm:text-3xl">
                  Organization Created!
                </h2>
                <p className="text-sm font-medium italic text-gray-500 sm:text-base">
                  Setting up your secure workspace...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="border-b border-gray-100 bg-gray-50/50 px-5 pb-5 pt-6 pr-12 sm:p-8 sm:pr-16 md:p-10">
                <div className="flex items-start gap-3 sm:items-center sm:gap-4">
                  <div className="shrink-0 rounded-xl bg-gray-900 p-2.5 shadow-lg sm:rounded-2xl sm:p-3">
                    <Building2 size={22} className="text-white sm:h-7 sm:w-7" />
                  </div>
                  <div className="min-w-0">
                    <h1
                      id="create-org-title"
                      className="text-lg font-black uppercase tracking-tight text-gray-900 sm:text-2xl"
                    >
                      Create Organization
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 sm:text-sm">
                      Register a New Organisation
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-5 px-5 py-6 sm:space-y-8 sm:p-8 md:p-10"
              >
                {/* Business Name — full width always */}
                <div className="space-y-2 sm:space-y-3">
                  <label className={labelClass} htmlFor="businessName">
                    <Briefcase size={14} /> Business Name
                  </label>
                  <input
                    id="businessName"
                    type="text"
                    name="businessName"
                    required
                    value={formData.businessName}
                    onChange={handleChange}
                    placeholder="e.g. Redtech"
                    className={inputClass}
                    autoComplete="organization"
                  />
                </div>

                {/* Admin names — 1 col mobile, 2 col sm+ */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                  <div className="space-y-2 sm:space-y-3">
                    <label className={labelClass} htmlFor="adminFirstName">
                      <User size={14} /> Admin First Name
                    </label>
                    <input
                      id="adminFirstName"
                      type="text"
                      name="adminFirstName"
                      required
                      value={formData.adminFirstName}
                      onChange={handleChange}
                      placeholder="John"
                      className={inputClass}
                      autoComplete="given-name"
                    />
                  </div>
                  <div className="space-y-2 sm:space-y-3">
                    <label className={labelClass} htmlFor="adminLastName">
                      Last Name
                    </label>
                    <input
                      id="adminLastName"
                      type="text"
                      name="adminLastName"
                      required
                      value={formData.adminLastName}
                      onChange={handleChange}
                      placeholder="Doe"
                      className={inputClass}
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                {/* Contact — 1 col mobile, 2 col sm+ */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                  <div className="space-y-2 sm:space-y-3">
                    <label className={labelClass} htmlFor="contactEmail">
                      <Mail size={14} /> Contact Email
                    </label>
                    <input
                      id="contactEmail"
                      type="email"
                      name="contactEmail"
                      required
                      value={formData.contactEmail}
                      onChange={handleChange}
                      placeholder="admin@business.com"
                      className={inputClass}
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2 sm:space-y-3">
                    <label className={labelClass} htmlFor="contactPhone">
                      <Phone size={14} /> Phone Number
                    </label>
                    <input
                      id="contactPhone"
                      type="tel"
                      name="contactPhone"
                      required
                      value={formData.contactPhone}
                      onChange={handleChange}
                      placeholder="+234..."
                      className={inputClass}
                      autoComplete="tel"
                    />
                  </div>
                </div>

                {/* Footer — stack on mobile, row on sm+ */}
                <div className="flex flex-col-reverse gap-3 border-t border-gray-50 pt-5 sm:flex-row sm:items-center sm:justify-end sm:gap-6 sm:pt-6">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={isSubmitting}
                    className="w-full py-3 text-center text-xs font-black uppercase tracking-widest text-gray-400 transition-colors hover:text-gray-900 disabled:opacity-50 sm:w-auto sm:py-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-8 py-3.5 text-xs font-black uppercase tracking-widest text-white shadow-xl transition-all hover:bg-gray-800 active:scale-[0.98] disabled:bg-gray-300 sm:w-auto sm:px-10 sm:py-4 sm:text-xs"
                  >
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : (
                      <>
                        Create
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateOrganizationModal;
