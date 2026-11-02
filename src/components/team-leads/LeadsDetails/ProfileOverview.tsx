"use client";

import React, { useState } from "react";
import { Copy, MapPin, Mail, Phone, Check } from "lucide-react";

type ViewType =
  | "details"
  | "profile"
  | "team"
  | "performance"
  | "workspaces"
  | "tasks";
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

// Updated to match your API user object
interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  roleId?: string;
  phoneNumber?: string;
  userPoints?: number;
  email?: string;
  // state: string;     // Commented out as requested
  // country: string;   // Commented out as requested
}

interface ProfileOverviewProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;
}

const ProfileOverview: React.FC<ProfileOverviewProps> = ({
  lead,
  onClose,
  setCurrentView,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  /**
   * Defensive formatting: checks if phone exists before calling .replace()
   * to avoid the "Cannot read properties of undefined (reading 'replace')" error.
   */
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return "No phone number provided";

    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 10) {
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }
    return phone;
  };

  return (
    <div className="w-full">
      <h2 className="mb-4 text-xl font-semibold text-[var(--pt-text)]">
        Contact Information
      </h2>
      <div className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-5 shadow-sm">
        <div className="space-y-5">
          {/* Email Section */}
          <div className="group flex max-w-fit items-center justify-between">
            <div
              className="flex cursor-pointer items-center transition-colors hover:text-[var(--pt-accent)]"
              onClick={() => lead.email && copyToClipboard(lead.email, "email")}
            >
              <Mail className="mr-2 h-4 w-4 shrink-0 text-[var(--pt-muted)]" />
              <span className="text-sm text-[var(--pt-text)] md:text-base">
                {lead.email}
              </span>

              <div className="ml-3 flex items-center">
                {copiedField === "email" ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4 text-[var(--pt-muted)] transition-opacity md:opacity-0 md:group-hover:opacity-100" />
                )}
              </div>
            </div>
            {copiedField === "email" && (
              <span className="ml-2 animate-pulse text-xs font-bold text-green-600">
                Copied!
              </span>
            )}
          </div>

          {/* Phone Section - Live Data */}
          <div className="group flex max-w-fit items-center justify-between">
            <div
              className="flex cursor-pointer items-center transition-colors hover:text-[var(--pt-accent)]"
              onClick={() =>
                lead.phoneNumber && copyToClipboard(lead.phoneNumber, "phone")
              }
            >
              <Phone className="mr-2 h-4 w-4 shrink-0 text-[var(--pt-muted)]" />
              <span className="text-sm text-[var(--pt-text)] md:text-base">
                {formatPhoneNumber(lead.phoneNumber)}
              </span>

              {lead.phoneNumber && (
                <div className="ml-3 flex items-center">
                  {copiedField === "phone" ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-[var(--pt-muted)] transition-opacity md:opacity-0 md:group-hover:opacity-100" />
                  )}
                </div>
              )}
            </div>
            {copiedField === "phone" && (
              <span className="ml-2 animate-pulse text-xs font-bold text-green-600">
                Copied!
              </span>
            )}
          </div>

          {/* Location Section - Commented out as backend lacks data */}
          {/* <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-2 text-[var(--pt-muted)] shrink-0" />
            <span className="text-sm md:text-base text-[var(--pt-text)]">{lead.state}, {lead.country}</span>
          </div>
          */}
        </div>
      </div>
    </div>
  );
};

export default ProfileOverview;
