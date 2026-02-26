// components/ui/ToastNotification.tsx
'use client';

import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import { ToastType } from './toast';

interface ToastNotificationProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

export function ToastNotification({ message, type, onClose, duration = 3000 }: ToastNotificationProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bgColor = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200'
  }[type];

  const textColor = {
    success: 'text-green-800',
    error: 'text-red-800',
    info: 'text-blue-800'
  }[type];

  const Icon = type === 'success' ? CheckCircle : XCircle;

  return (
    <div className={`fixed top-24 right-4 z-50 flex items-center gap-3 p-4 rounded-xl border ${bgColor} shadow-lg animate-slide-in`}>
      <Icon className={`h-5 w-5 ${textColor}`} />
      <div className="flex-1">
        <p className={`text-sm font-medium ${textColor}`}>{message}</p>
      </div>
      <button
        onClick={onClose}
        className="p-1 hover:opacity-70 transition-opacity"
      >
        <X className="h-4 w-4 text-gray-500" />
      </button>
    </div>
  );
}