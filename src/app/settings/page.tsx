import { Suspense } from 'react';
import SettingsComponent from '@/components/settings/Settings';
import LoadingFallback from '@/components/ui/LoadingFalling';

export default function SettingsPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SettingsComponent />
    </Suspense>
  );
}