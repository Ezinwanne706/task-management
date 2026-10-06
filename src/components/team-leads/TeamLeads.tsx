"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import StaffStatus from "@/components/team-leads/StaffStatus";
import InviteLead from "@/components/team-leads/InviteTeamLead";

const TeamLeadsContent: React.FC = () => {
  const searchParams = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (searchParams.get("autoOpen") === "true") {
      setIsModalOpen(true);
    }
  }, [searchParams]);

  const handleInviteSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--pt-bg)] p-4 text-[var(--pt-text)] md:p-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div id="teamleads" className="space-y-1">
              <h1 className="text-2xl font-bold text-[var(--pt-text)] md:text-3xl">
                Team Leads
              </h1>
              <p className="text-sm text-[var(--pt-muted)] md:text-base">
                Organisation-wide overview and team performance metrics
              </p>
            </div>
            <div id="teamleads-invite">
              <div className="inline-block w-full rounded-lg bg-[var(--pt-accent)] px-5 py-2.5 font-bold text-white transition-colors md:w-auto">
                + Invite Team Leads
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--pt-bg)] p-4 text-[var(--pt-text)] md:p-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div id="teamleads" className="space-y-1">
            <h1 className="text-2xl font-bold text-[var(--pt-text)] md:text-3xl">
              Team Leads
            </h1>
            <p className="text-sm text-[var(--pt-muted)] md:text-base">
              Organisation-wide overview and team performance metrics
            </p>
          </div>
          <div id="teamleads-invite">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex w-full items-center justify-center rounded-lg bg-[var(--pt-btn-primary)] px-5 py-2.5 font-bold whitespace-nowrap text-[var(--pt-btn-primary-text)] transition-colors hover:bg-[var(--pt-btn-primary-hover)] md:w-auto"
            >
              + Invite Users
            </button>
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <StaffStatus key={refreshKey} />
        </div>
      </div>

      <InviteLead
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleInviteSuccess}
      />
    </div>
  );
};

const TeamLeads: React.FC = () => (
  <Suspense
    fallback={
      <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] text-[var(--pt-muted)]">
        Loading...
      </div>
    }
  >
    <TeamLeadsContent />
  </Suspense>
);

export default TeamLeads;
