"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Loader2, AlertCircle } from "lucide-react";
import Cookies from "js-cookie";
import { useInviteTeamLead } from "@/actions/invite/hooks/useInviteTeamLead";
import { getRolesAction } from "@/actions/roles/getRolesAction";
import { getDepartmentsAction } from "@/actions/department/getDepartmentsAction";
import { resendUserInvite } from "@/actions/invite/resendUserInvite";
import { useToast } from "@/components/ui/toast";

interface InviteLeadProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  inviteData?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    userType: string;
    departmentId: string;
    roleId: string;
  } | null;
}

interface Department {
  id: string;
  name: string;
  description?: string;
}

interface Role {
  id: string;
  name: string;
  organizationId?: string;
}

const USER_TYPES = [
  { value: "MANAGEMENTSTAFF", label: "Management Staff" },
  { value: "TEAMLEAD", label: "Team Lead" },
];

const PAGE_SIZE = 100;

const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    return "+234" + cleaned.slice(1);
  }
  if (cleaned.startsWith("234") && cleaned.length === 12) {
    return "+" + cleaned;
  }
  if (phone.startsWith("+") && phone.length >= 10) {
    return phone.replace(/\s/g, "");
  }
  if (cleaned.length === 10 && !cleaned.startsWith("0")) {
    return "+234" + cleaned;
  }
  if (!phone.startsWith("+")) {
    return "+" + cleaned;
  }
  return phone.replace(/\s/g, "");
};

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  userType: "",
  departmentId: "",
  roleId: "",
};

const InviteLead: React.FC<InviteLeadProps> = ({
  isOpen,
  onClose,
  onSuccess,
  inviteData,
}) => {
  const { showToast } = useToast();
  const isEditing = !!inviteData;
  const { inviteLead } = useInviteTeamLead();

  const [formData, setFormData] = useState(emptyForm);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [isOtherRole, setIsOtherRole] = useState(false);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const orgId = Cookies.get("organizationId");

      const [deptsResult, rolesResult] = await Promise.all([
        getDepartmentsAction({
          organizationId: orgId,
          currentPage: 1,
          pageSize: PAGE_SIZE,
        }),
        getRolesAction({
          organizationId: orgId,
          currentPage: 1,
          pageSize: PAGE_SIZE,
        }),
      ]);

      if (deptsResult?.success) {
        setDepartments(deptsResult.data || []);
      } else {
        showToast(deptsResult?.error || "Failed to load departments", "error");
      }

      if (rolesResult?.success) {
        setRoles((rolesResult.data as Role[]) || []);
      } else {
        showToast(rolesResult?.error || "Failed to load roles", "error");
      }
    } catch {
      showToast("Failed to load departments or roles", "error");
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!isOpen) return;

    loadData();
    setInviteError(null);
    setIsOtherRole(false);

    if (inviteData) {
      setFormData({
        firstName: inviteData.firstName || "",
        lastName: inviteData.lastName || "",
        email: inviteData.email || "",
        phoneNumber: inviteData.phoneNumber || "",
        userType: inviteData.userType || "",
        departmentId: inviteData.departmentId || "",
        roleId: inviteData.roleId || "",
      });
    } else {
      setFormData(emptyForm);
    }
  }, [isOpen, inviteData, loadData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setInviteError(null);
  };

  const handleRoleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "OTHER") {
      setIsOtherRole(true);
      setFormData((prev) => ({ ...prev, roleId: "" }));
    } else {
      setIsOtherRole(false);
      setFormData((prev) => ({ ...prev, roleId: value }));
    }
    setInviteError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setInviteError(null);

    const formattedPhone = formatPhoneNumber(formData.phoneNumber);
    const phoneRegex = /^\+[1-9][0-9]{9,14}$/;
    if (!phoneRegex.test(formattedPhone)) {
      setInviteError(
        "Please enter a valid phone number (e.g., +2348012345678 or 08012345678)",
      );
      setIsSubmitting(false);
      return;
    }

    if (!formData.userType) {
      setInviteError("Please select a user type");
      setIsSubmitting(false);
      return;
    }

    if (!formData.departmentId) {
      setInviteError("Please select a department");
      setIsSubmitting(false);
      return;
    }

    if (isOtherRole) {
      setInviteError(
        'Please create the role first, then select it from the dropdown.',
      );
      setIsSubmitting(false);
      return;
    }

    if (!formData.roleId) {
      setInviteError("Please select a role");
      setIsSubmitting(false);
      return;
    }

    try {
      let result: { success?: boolean; error?: string } | undefined;

      if (isEditing && inviteData?.id) {
        const res = await resendUserInvite({
          invitationId: inviteData.id,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phoneNumber: formattedPhone,
          departmentId: formData.departmentId as "string",
          roleId: formData.roleId,
        });
        result = res && !(res as { error?: string }).error
          ? { success: true }
          : { success: false, error: (res as { error?: string })?.error };
      } else {
        result = await inviteLead({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phoneNumber: formattedPhone,
          userType: formData.userType,
          departmentId: formData.departmentId,
          roleId: formData.roleId,
        });
      }

      if (result?.success) {
        setShowSuccess(true);
        showToast(
          isEditing
            ? "Invitation updated successfully!"
            : "Invitation sent successfully!",
          "success",
        );

        setFormData(emptyForm);
        setIsOtherRole(false);
        onSuccess?.();

        setTimeout(() => {
          setShowSuccess(false);
          onClose();
        }, 2000);
      } else if (result?.error) {
        setInviteError(result.error);
        showToast(result.error, "error");
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to process invitation";
      setInviteError(errorMsg);
      showToast(errorMsg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData(emptyForm);
    setIsOtherRole(false);
    setInviteError(null);
    onClose();
  };

  return (
    <>
      {showSuccess && (
        <div className="fixed left-1/2 top-4 z-[110] -translate-x-1/2 rounded-md bg-green-500 px-4 py-2 text-sm text-white shadow-lg">
          {isEditing
            ? "Invitation updated successfully!"
            : "Invitation sent successfully!"}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="z-[100] max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border-8 border-gray-200 bg-white p-6 shadow-lg">
            <div className="mb-4 rounded-sm border bg-gray-50 p-6">
              <div className="mb-4 flex items-center">
                <Image
                  src="/Members.svg"
                  alt="Invite Member"
                  width={18}
                  height={18}
                  className="mr-2"
                />
                <h2 className="text-xl font-bold text-black">
                  {isEditing ? "Edit Invitation" : "Invite Users"}
                </h2>
              </div>
              <p className="text-gray-400">
                {isEditing
                  ? "Update details, user type, role, and department information for this pending invitation."
                  : "Select user type, role, and department, then invite users to platform."}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {inviteError && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Submission Failed</p>
                    <p>{inviteError}</p>
                  </div>
                </div>
              )}

              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label
                    className="mb-1 block text-gray-700"
                    htmlFor="firstName"
                  >
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    placeholder="e.g. Ada"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-black caret-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label
                    className="mb-1 block text-gray-700"
                    htmlFor="lastName"
                  >
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    placeholder="e.g. Obi"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-black caret-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-gray-700" htmlFor="email">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="e.g. adaobi@hello.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black caret-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="mb-4">
                <label
                  className="mb-1 block text-gray-700"
                  htmlFor="phoneNumber"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  placeholder="e.g. 08012345678 or +2348012345678"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black caret-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-gray-400">
                  Enter Nigerian number (e.g., 08012345678 or +2348012345678)
                </p>
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-gray-700" htmlFor="userType">
                  User Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="userType"
                  name="userType"
                  value={formData.userType}
                  onChange={handleChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={isSubmitting || loadingData}
                >
                  <option value="">Select User Type</option>
                  {USER_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label
                  className="mb-1 block text-gray-700"
                  htmlFor="departmentId"
                >
                  Department <span className="text-red-500">*</span>
                </label>
                <select
                  id="departmentId"
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={isSubmitting || loadingData}
                >
                  <option value="">Select Department</option>
                  {loadingData ? (
                    <option disabled>Loading departments...</option>
                  ) : (
                    departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="mb-4">
                <label
                  className="mb-1 block font-bold text-gray-700"
                  htmlFor="roleId"
                >
                  Role <span className="text-red-500">*</span>
                </label>
                <select
                  id="roleId"
                  name="roleId"
                  value={isOtherRole ? "OTHER" : formData.roleId}
                  onChange={handleRoleSelectChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  required={!isOtherRole}
                  disabled={isSubmitting || loadingData}
                >
                  <option value="">Select Role</option>
                  {loadingData ? (
                    <option disabled>Loading roles...</option>
                  ) : (
                    roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))
                  )}
                  <option value="OTHER" className="font-bold text-blue-600">
                    + Other (Create new role)
                  </option>
                </select>

                {isOtherRole && (
                  <div className="mt-2 rounded-md border border-blue-200 bg-blue-50 p-3">
                    <p className="text-xs text-blue-700">
                      Create the new role from the Roles page, then return here
                      and select it from this dropdown.
                    </p>
                  </div>
                )}

                <p className="mt-1 text-xs text-gray-400">
                  The role determines what permissions the user will have
                </p>
              </div>

              {loadingData && (
                <div className="mb-4 flex items-center gap-2 rounded-md bg-blue-50 p-3 text-sm text-blue-700">
                  <Loader2 className="animate-spin" size={16} />
                  Loading departments and roles...
                </div>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border-2 border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
                  disabled={
                    isSubmitting ||
                    loadingData ||
                    !formData.firstName ||
                    !formData.lastName ||
                    !formData.email ||
                    !formData.phoneNumber ||
                    !formData.userType ||
                    !formData.departmentId ||
                    (!isOtherRole && !formData.roleId)
                  }
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {isEditing ? "Updating..." : "Sending..."}
                    </>
                  ) : isEditing ? (
                    "Update Invitation"
                  ) : (
                    "Send Invitation"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default InviteLead;