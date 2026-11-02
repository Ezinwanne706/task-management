// src/app/(dashboard)/dashboard/changeRequest/page.tsx
import ChangeRequestTable from "@/components/change-request/changeRequestTable";
import type { ComponentType } from "react";

const ChangeRequestTableWithoutProps =
  ChangeRequestTable as unknown as ComponentType<Record<string, never>>;

export default function ChangeRequestPage() {
  return (
    <div className="p-6">
      <ChangeRequestTableWithoutProps />
    </div>
  );
}
