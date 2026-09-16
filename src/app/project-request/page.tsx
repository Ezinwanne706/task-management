// src/app/request/page.tsx
// import React from 'react';
// import RequestForm from '@/components/request/RequestForm';
// import RequestForm from "@/components/request/RequestForm";
import type { Metadata } from "next";
import ChangeRequestFormPage from "../(dashboard)/dashboard/changeRequest/requestForm/page";

export const metadata: Metadata = {
  title: "Project Request",
  description: "Submit your project idea or initiative for review",
};

export default function RequestPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50">
      <ChangeRequestFormPage />
    </div>
  );
}
