import { Suspense } from "react";
import ActivateAccount from "@/components/auth/ActivateAccount";

export default function ActivatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">
          Loading…
        </div>
      }
    >
      <ActivateAccount />
    </Suspense>
  );
}
