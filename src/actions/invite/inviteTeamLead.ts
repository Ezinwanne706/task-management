// e.g. src/actions/teamleads/inviteTeamLead.ts
import { fetchData } from "../../utils/fetchData";
import {
  InviteTeamLeadPayload,
  InviteTeamLeadResponse,
} from "@/components/team-leads/team.types";
import Cookies from "js-cookie";

export const inviteTeamLead = async (
  values: Omit<InviteTeamLeadPayload, "organizationId">,
): Promise<InviteTeamLeadResponse | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    throw new Error("Authentication API base URL is not configured");
  }

  const organizationId = Cookies.get("organizationId");
  if (!organizationId) {
    throw new Error("Organization ID not found. Please log in again.");
  }

  const payload: InviteTeamLeadPayload = {
    ...values,
    organizationId,
  };

  const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/invitation/invite-user`;

  const response = await fetchData<InviteTeamLeadResponse>(endpoint, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return response ?? null;
};