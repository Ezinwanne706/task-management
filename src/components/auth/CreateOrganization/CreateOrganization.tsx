// /* eslint-disable @typescript-eslint/no-explicit-any */
// // components/organization/CreateOrganizationForm.tsx

// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import Image from 'next/image';
// import Link from 'next/link';
// import { Building2, Mail, Phone, Loader2, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
// import { createOrganization } from '@/actions/auth/createOrganisation';
// import { loginUser } from '@/actions/auth/login';
// import { useToast } from '@/components/ui/toast';

// export default function CreateOrganizationForm() {
//   const router = useRouter();
//   const { showToast } = useToast();
  
//   const [formData, setFormData] = useState({
//     businessName: '',
//     contactEmail: '',
//     contactPhoneNumber: '',
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState(false);

//   // Auto-fill email and auto-login after account creation
//   useEffect(() => {
//     const autoLoginAndSetup = async () => {
//       const tempEmail = localStorage.getItem('tempEmail');
//       const tempPassword = localStorage.getItem('tempPassword');
      
//       if (tempEmail && tempPassword) {
//         console.log('🔄 Auto-logging in after account creation...');
//         try {
//           // Auto-login the user
//           const loginResponse = await loginUser(tempEmail, tempPassword);
          
//           if (loginResponse.status) {
//             console.log('✅ Auto-login successful');
//             showToast('Logged in successfully!', 'success');
            
//             // Clear temp credentials
//             localStorage.removeItem('tempEmail');
//             localStorage.removeItem('tempPassword');
            
//             // Set the email in form
//             setFormData(prev => ({
//               ...prev,
//               contactEmail: tempEmail,
//             }));
//           }
//         } catch (err: any) {
//           console.error('Auto-login failed:', err);
//           // Don't show error toast, just let user login manually
//         }
//       }
//     };
    
//     autoLoginAndSetup();
//   }, [showToast]);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');

//     if (!formData.businessName.trim()) {
//       setError('Business name is required');
//       return;
//     }
//     if (!formData.contactEmail.trim()) {
//       setError('Contact email is required');
//       return;
//     }
//     if (!formData.contactPhoneNumber.trim()) {
//       setError('Contact phone number is required');
//       return;
//     }

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(formData.contactEmail)) {
//       setError('Please enter a valid email address');
//       return;
//     }

//     const phoneRegex = /^\+?[1-9]\d{1,14}$/;
//     if (!phoneRegex.test(formData.contactPhoneNumber)) {
//       setError('Please enter a valid phone number (e.g., +1234567890)');
//       return;
//     }

//     setIsLoading(true);

//     try {
//       // Get the token from localStorage (set by login)
//       const token = localStorage.getItem('accessToken');
      
//       if (!token) {
//         throw new Error('Please log in first');
//       }

//       const response = await createOrganization({
//         businessName: formData.businessName,
//         contactEmail: formData.contactEmail,
//         contactPhoneNumber: formData.contactPhoneNumber,
//       });

//       if (response.status) {
//         setSuccess(true);
//         showToast('Organization created successfully! Redirecting to dashboard...', 'success');
        
//         // Redirect to dashboard after 2 seconds
//         setTimeout(() => {
//           router.push('/dashboard');
//         }, 2000);
//       }
//     } catch (err: any) {
//       setError(err.message || 'Organization creation failed');
//       showToast(err.message || 'Organization creation failed', 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   if (success) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-white p-6">
//         <div className="w-full max-w-[440px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
//           <div className="mb-6 p-4 bg-green-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
//             <CheckCircle2 className="text-green-600" size={40} />
//           </div>
          
//           <h1 className="text-[32px] font-black text-gray-900 mb-3">Organization Ready!</h1>
          
//           <p className="text-gray-500 font-medium mb-4">
//             Your organization has been successfully set up.
//           </p>
//           <p className="text-gray-400 text-sm mb-8">
//             Redirecting you to your dashboard...
//           </p>
          
//           <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-white p-6">
//       <div className="w-full max-w-[480px] flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
//         {/* Logo */}
//         <div className="mb-8 p-3 bg-gray-900 rounded-xl shadow-lg">
//           <Image src="/Protrack.svg" alt="ProTrack Logo" width={32} height={32} priority />
//         </div>

//         {/* Header */}
//         <div className="text-center mb-8">
//           <h1 className="text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3">
//             Create Organization
//           </h1>
//           <p className="text-gray-500 font-medium">
//             Set up your organization to get started
//           </p>
//         </div>

//         {/* Info Box */}
//         <div className="w-full mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
//           <div className="flex items-start gap-3">
//             <Building2 size={20} className="text-blue-600 mt-0.5" />
//             <div>
//               <p className="text-sm font-medium text-blue-800">Organization Setup</p>
//               <p className="text-xs text-blue-600 mt-1">
//                 This will create your organization profile. You can add departments and invite team members later.
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
//             <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
//             <span>{error}</span>
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="w-full space-y-5">
//           <div className="space-y-2">
//             <label className="text-sm font-bold text-gray-900 ml-1">
//               Business Name <span className="text-red-500">*</span>
//             </label>
//             <div className="relative">
//               <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//               <input
//                 type="text"
//                 name="businessName"
//                 value={formData.businessName}
//                 onChange={handleChange}
//                 placeholder="Awesome Food Limited"
//                 className="w-full pl-12 p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all"
//                 required
//                 disabled={isLoading}
//               />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <label className="text-sm font-bold text-gray-900 ml-1">
//               Contact Email <span className="text-red-500">*</span>
//             </label>
//             <div className="relative">
//               <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//               <input
//                 type="email"
//                 name="contactEmail"
//                 value={formData.contactEmail}
//                 onChange={handleChange}
//                 placeholder="contact@awesomefood.com"
//                 className="w-full pl-12 p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all"
//                 required
//                 disabled={isLoading}
//               />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <label className="text-sm font-bold text-gray-900 ml-1">
//               Contact Phone Number <span className="text-red-500">*</span>
//             </label>
//             <div className="relative">
//               <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//               <input
//                 type="tel"
//                 name="contactPhoneNumber"
//                 value={formData.contactPhoneNumber}
//                 onChange={handleChange}
//                 placeholder="+2348165626333"
//                 className="w-full pl-12 p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-gray-400 transition-all"
//                 required
//                 disabled={isLoading}
//               />
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={isLoading}
//             className="w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-70 mt-6"
//           >
//             {isLoading ? (
//               <>
//                 <Loader2 size={20} className="animate-spin" />
//                 Creating Organization...
//               </>
//             ) : (
//               'Create Organization'
//             )}
//           </button>
//         </form>

//         <Link 
//           href="/dashboard" 
//           className="mt-8 flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors group"
//         >
//           <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
//           Skip for now
//         </Link>
//       </div>
//     </div>
//   );
// }