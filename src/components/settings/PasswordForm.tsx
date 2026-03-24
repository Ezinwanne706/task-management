/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from 'react';
import { ShieldCheck, Loader2, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { changePassword } from '@/actions/auth/changePassword';
import { useToast } from '@/components/ui/toast';

interface PasswordFormProps {
  onSave: () => void;
}

export default function PasswordForm({ onSave }: PasswordFormProps) {
  const { showToast } = useToast();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Password strength checks
  const hasMinLength = newPassword.length >= 8;
  const hasUpperCase = /[A-Z]/.test(newPassword);
  const hasLowerCase = /[a-z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const isStrong = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    
    // Validation
    if (!currentPassword) {
      setError('Current password is required');
      return;
    }
    
    if (!newPassword) {
      setError('New password is required');
      return;
    }
    
    if (!isStrong) {
      setError('Password must meet all requirements below');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    
    if (currentPassword === newPassword) {
      setError('New password must be different from current password');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await changePassword(currentPassword, newPassword, confirmPassword);
      
      if (response.status) {
        setSuccess(true);
        showToast(response.message || 'Password changed successfully!', 'success');
        
        // Clear form
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        
        // Call onSave after success
        setTimeout(() => {
          onSave();
        }, 1500);
      } else {
        throw new Error(response.message || 'Failed to change password');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to change password');
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="text-green-600" size={32} />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">Password Updated!</h3>
        <p className="text-sm text-gray-500">Your password has been changed successfully.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in duration-500">
      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {/* Current Password */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Current Password</label>
        <div className="relative">
          <input 
            type={showCurrentPass ? 'text' : 'password'} 
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password" 
            className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-10"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowCurrentPass(!showCurrentPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showCurrentPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      
      {/* New Password */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">New Password</label>
        <div className="relative">
          <input 
            type={showNewPass ? 'text' : 'password'} 
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password" 
            className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-10"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowNewPass(!showNewPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        
        {/* Password Requirements */}
        <div className="text-xs space-y-1 mt-2">
          <p className={`flex items-center gap-1 ${hasMinLength ? 'text-green-600' : 'text-gray-400'}`}>
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasMinLength ? 'bg-green-600' : 'bg-gray-400'}`}></span>
            At least 8 characters
          </p>
          <p className={`flex items-center gap-1 ${hasUpperCase ? 'text-green-600' : 'text-gray-400'}`}>
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasUpperCase ? 'bg-green-600' : 'bg-gray-400'}`}></span>
            One uppercase letter
          </p>
          <p className={`flex items-center gap-1 ${hasLowerCase ? 'text-green-600' : 'text-gray-400'}`}>
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasLowerCase ? 'bg-green-600' : 'bg-gray-400'}`}></span>
            One lowercase letter
          </p>
          <p className={`flex items-center gap-1 ${hasNumber ? 'text-green-600' : 'text-gray-400'}`}>
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${hasNumber ? 'bg-green-600' : 'bg-gray-400'}`}></span>
            One number
          </p>
        </div>
      </div>
      
      {/* Confirm New Password */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
        <div className="relative">
          <input 
            type={showConfirmPass ? 'text' : 'password'} 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password" 
            className={`w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-10 ${
              confirmPassword && newPassword !== confirmPassword
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPass(!showConfirmPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {confirmPassword && newPassword !== confirmPassword && (
          <p className="text-xs text-red-500">Passwords do not match</p>
        )}
      </div>

      <button 
        disabled={loading || !currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || !isStrong} 
        className="bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
        Update Password
      </button>
    </form>
  );
}