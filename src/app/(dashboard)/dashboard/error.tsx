'use client';

import { useEffect } from 'react';
import Button from '@/components/common/Button';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';

/**
 * Route-level error boundary. Next redacts server error messages in production
 * and exposes only `digest`, which is what an operator should quote to support —
 * so we surface the digest rather than raw error text.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error:', error.digest ?? error.message);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="bg-red-50 p-4 rounded-full">
        <AlertCircle className="h-10 w-10 text-red-600" />
      </div>

      <h1 className="text-2xl font-semibold text-gray-900">
        Something went wrong
      </h1>

      <p className="max-w-md text-sm text-gray-600">
        This screen failed to load. Your session is still active — retrying is
        safe and will not repeat any action you already submitted.
      </p>

      {error.digest && (
        <p className="text-xs text-gray-500 mt-2">
          Reference: <span className="font-mono font-bold text-gray-700">{error.digest}</span>
        </p>
      )}

      <div className="mt-4 flex gap-3">
        <Button 
          size="md"
          icon={RotateCcw}
          iconPosition="left"
          onClick={() => reset()}
        >
          Try again
        </Button>
        <Button 
          variant="outline"
          size="md"
          icon={Home}
          iconPosition="left"
          onClick={() => (window.location.href = '/dashboard')}
        >
          Dashboard
        </Button>
      </div>
    </div>
  );
}