import { Suspense } from 'react';
import NewUser from '@/components/auth/NewUser';
import LoadingFallback from '@/components/ui/LoadingFalling';

export default function NewUserPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <NewUser />
    </Suspense>
  );
}