'use client';

import { ClipboardList } from 'lucide-react';

export default function TaskList() {
  // Empty state for now
  const hasTasks = false;

  if (!hasTasks) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <ClipboardList className="text-gray-400" size={32} />
        </div>
        <h3 className="text-lg font-semibold text-gray-800">You don't have any tasks yet</h3>
        <p className="text-gray-500 mt-2 max-w-md mx-auto">
          Your tasks will appear here once you create them. Click "Create New Task" to get started!
        </p>
      </div>
    );
  }

  // This will be populated later when we have tasks
  return (
    <div>
      {/* Task items will go here */}
    </div>
  );
}