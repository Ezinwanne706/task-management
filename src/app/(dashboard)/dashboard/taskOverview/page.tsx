'use client'; // Ensure this is at the top if MyTask is a client component

import React, { Suspense } from 'react';
import MyTask from "@/components/my-tasks/my-tasks";

function page() {
  return (
    <div>
      {/* Wrap MyTask in Suspense because it (or its children) 
        uses useSearchParams() 
      */}
      <Suspense fallback={
        <div className="flex h-screen w-full items-center justify-center bg-white">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            <p className="text-sm font-medium text-gray-500">Loading your tasks...</p>
          </div>
        </div>
      }>
        <MyTask />
      </Suspense>
    </div>
  );
}

export default page;