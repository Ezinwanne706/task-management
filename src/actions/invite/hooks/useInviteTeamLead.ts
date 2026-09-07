// e.g. src/hooks/useInviteTeamLead.ts
"use client";

import { useState } from "react";
import { inviteUser } from "@/actions/invite/inviteUser";

interface InviteLeadParams {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  userType: string;
  departmentId: string;
  roleId: string;
}

export const useInviteTeamLead = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inviteLead = async (params: InviteLeadParams) => {
    setLoading(true);
    setError(null);

    try {
      const result = await inviteUser(params);

      if (result?.status === true) {
        return { success: true, data: result };
      }
      return {
        success: false,
        error: result?.message || "Failed to send invitation",
      };
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to send invitation";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return { inviteLead, loading, error };
};