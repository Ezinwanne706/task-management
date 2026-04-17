// app/(auth)/login/page.tsx

import { Suspense } from 'react';
import LoginForm from '@/components/auth/LoginForm';
import LoadingFallback from '@/components/ui/LoadingFalling';

export default function LoginPage() {
  return (
    // Wrap the component that uses useSearchParams in Suspense
    <Suspense fallback={<LoadingFallback />}>
      <LoginForm />
    </Suspense>
  );
}