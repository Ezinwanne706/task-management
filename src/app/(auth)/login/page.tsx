// app/(auth)/login/page.tsx

import { Suspense } from 'react';
import LoginForm from '@/components/auth/LoginForm';
import LoadingFallback from '@/components/ui/LoadingFalling';

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <LoginForm />
    </Suspense>
  );
}