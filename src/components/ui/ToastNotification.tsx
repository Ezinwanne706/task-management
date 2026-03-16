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
    
    <div 
  className={`fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md 
    flex items-center gap-3 p-4 rounded-xl border shadow-lg
    animate-in slide-in-from-top-full duration-500 ${bgColor} border-current/10`}
  style={{ isolation: 'isolate' }}
>
  <div className="flex-shrink-0">
    <Icon className={`h-5 w-5 ${textColor}`} />
  </div>
  <div className="flex-1">
    <h3 className={`text-sm font-black tracking-wider ${textColor}`}>
      {type === 'success' ? 'Successful!' : 'Error!'}
    </h3>
    <p className={`text-sm font-bold tracking-tight ${textColor}`}>
      {message}
    </p>
  </div>
  <button
    onClick={onClose}
    className="ml-2 p-1 rounded-lg hover:bg-black/5 transition-colors"
  >
    <X className="h-4 w-4 opacity-50 hover:opacity-100" />
  </button>
</div>
  );
}