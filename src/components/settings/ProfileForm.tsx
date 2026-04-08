/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useEffect } from 'react';
import { Save, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface ProfileFormProps {
  onSave: () => void;
}

export default function ProfileForm({ onSave }: ProfileFormProps) {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });

  // Load user data from localStorage
  useEffect(() => {
    const loadProfile = () => {
      try {
        // Get user data from localStorage
        const userDataStr = localStorage.getItem('userData');
        
        if (userDataStr) {
          const userData = JSON.parse(userDataStr);
          console.log('📦 ProfileForm - Loading userData:', userData);
          
          // Try to get first name and last name from stored values
          let firstName = localStorage.getItem('userFirstName');
          let lastName = localStorage.getItem('userLastName');
          const email = localStorage.getItem('userEmail');
          
          // If not found, try to extract from fullName
          if ((!firstName || !lastName) && userData.fullName) {
            const nameParts = userData.fullName.split(' ').filter(Boolean);
            firstName = firstName || nameParts[0] || '';
            lastName = lastName || nameParts.slice(1).join(' ') || '';
          }
          
          // If still not found, try to extract from email
          if (!firstName && !lastName && userData.email) {
            const emailName = userData.email.split('@')[0];
            const nameParts = emailName.replace(/[._-]/g, ' ').split(' ');
            firstName = nameParts[0] || '';
            lastName = nameParts.slice(1).join(' ') || '';
          }
          
          setFormData({
            firstName: firstName || '',
            lastName: lastName || '',
            email: email || userData.email || '',
          });
          
          // Store for future use
          if (firstName) localStorage.setItem('userFirstName', firstName);
          if (lastName) localStorage.setItem('userLastName', lastName);
          if (userData.email) localStorage.setItem('userEmail', userData.email);
          
        } else {
          console.warn('No userData found in localStorage');
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
    };
    
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.firstName.trim()) {
      setError('First name is required');
      return;
    }

    if (!formData.lastName.trim()) {
      setError('Last name is required');
      return;
    }

    setLoading(true);

    try {
      // TODO: Replace with actual API call to update profile
      // const response = await updateUserProfile({
      //   firstName: formData.firstName,
      //   lastName: formData.lastName,
      // });
      
      // Simulate API call (replace with real update later)
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Update localStorage with new values
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      
      // Get existing userData
      const userDataStr = localStorage.getItem('userData');
      if (userDataStr) {
        const userData = JSON.parse(userDataStr);
        userData.fullName = fullName;
        localStorage.setItem('userData', JSON.stringify(userData));
      }
      
      // Update individual fields
      localStorage.setItem('userFirstName', formData.firstName);
      localStorage.setItem('userLastName', formData.lastName);
      localStorage.setItem('userName', fullName);
      
      // Dispatch event to update other components
      window.dispatchEvent(new CustomEvent('profile-updated', { 
        detail: { 
          fullName: fullName,
          firstName: formData.firstName,
          lastName: formData.lastName
        } 
      }));
      
      // Also dispatch user-login event to refresh all components
      window.dispatchEvent(new CustomEvent('user-login'));

      setSuccess(true);
      showToast('Profile updated successfully!', 'success');

      setTimeout(() => {
        onSave();
      }, 1500);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to update profile';
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className='flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500'>
        <div className='w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4'>
          <CheckCircle2 className='text-green-600' size={32} />
        </div>
        <h3 className='text-lg font-bold text-gray-900 mb-1'>Profile Updated!</h3>
        <p className='text-sm text-gray-500'>Your profile has been updated successfully.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6 animate-in fade-in duration-500'>
      {/* Error Message */}
      {error && (
        <div className='p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
          <AlertCircle size={16} className='mt-0.5 flex-shrink-0' />
          <span>{error}</span>
        </div>
      )}

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-700'>First Name</label>
          <input
            type='text'
            name='firstName'
            value={formData.firstName}
            onChange={handleChange}
            placeholder='e.g. Onyekachi'
            className='w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all'
            disabled={loading}
          />
        </div>

        <div className='space-y-2'>
          <label className='text-sm font-medium text-gray-700'>Last Name</label>
          <input
            type='text'
            name='lastName'
            value={formData.lastName}
            onChange={handleChange}
            placeholder='e.g. Ngwobia'
            className='w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all'
            disabled={loading}
          />
        </div>
      </div>

      <div className='space-y-2'>
        <label className='text-sm font-medium text-gray-700'>Email Address</label>
        <input
          type='email'
          name='email'
          value={formData.email}
          onChange={handleChange}
          placeholder='onyekachi.ngwobia@redtechlimited.com'
          className='w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50'
          disabled={true}
        />
        <p className='text-xs text-gray-400'>Email cannot be changed</p>
      </div>

      <button
        disabled={loading}
        className='bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md'
      >
        {loading ? (
          <Loader2 className='animate-spin' size={18} />
        ) : (
          <Save size={18} />
        )}
        Save Profile
      </button>
    </form>
  );
}