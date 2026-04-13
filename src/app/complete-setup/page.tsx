// app/complete-setup/page.tsx

import { Suspense } from 'react';
import CompleteSetupForm from '@/components/auth/CompleteSetupForm';

export default function CompleteSetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <CompleteSetupForm />
    </Suspense>
  );
}