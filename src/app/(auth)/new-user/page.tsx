import { Suspense } from 'react';
import NewUser from '@/components/auth/NewUser';

export default function NewUserPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        <div className="animate-pulse">
          <div className="mb-8 p-3 bg-gray-200 rounded-xl w-16 h-16"></div>
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-48 mb-8"></div>
          <div className="h-12 bg-gray-200 rounded w-full"></div>
        </div>
      </div>
    </div>}>
      <NewUser />
    </Suspense>
  );
}