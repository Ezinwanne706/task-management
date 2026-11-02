"use client";

import React, { useMemo, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Search, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import {
  editApprovalGroup,
  editApprovalGroupPayload,
} from "@/actions/approvalWorkflow/putApprovalWorkflow";
import { getApprovalGroupsUsersAction } from "@/actions/approvalWorkflow/getApprovalWorkflow";
import { getUsersAction } from "@/actions/users/getAllUsers";

const FormSchema = Yup.object().shape({
  name: Yup.string()
    .required("Group Name is required")
    .max(50, "Group Name must be at most 50 characters"),
  groupMembersUserIds: Yup.array().min(
    1,
    "At least one group member is required",
  ),
  defaultApproverUserId: Yup.string().required("Default Approver is required"),
});

interface Member {
  id: string;
  email: string;
  fullName: string;
}

interface ApprovalGroupItem {
  id: string;
  name: string;
  defaultApproverId: string;
  defaultApproverFullName: string;
  defaultApproverEmail: string;
  organizationId: string;
  members: Member[];
}

interface UpdateGroupProps {
  groupData: ApprovalGroupItem;
  onSuccessClose?: (message?: string) => void;
}

interface FormValues {
  id: string;
  name: string;
  groupMembersUserIds: string[];
  defaultApproverUserId: string;
  organizationId: string;
}

interface UserOption {
  id: string;
  name: string;
  email: string;
}

interface ApprovalGroupUserApi {
  userId?: string;
  id?: string;
  email?: string;
  isDeleted?: boolean;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface OrgUserApi {
  id?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

function extractGroupUsers(data: unknown): ApprovalGroupUserApi[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as ApprovalGroupUserApi[];
  const payload = data as { approvalGroupUsers?: ApprovalGroupUserApi[] };
  if (Array.isArray(payload.approvalGroupUsers)) {
    return payload.approvalGroupUsers;
  }
  return [];
}

export default function UpdateGroup({
  groupData,
  onSuccessClose,
}: UpdateGroupProps) {
  const [isPending, setIsPending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: currentMembers = groupData.members,
    isLoading: isMembersLoading,
  } = useQuery({
    queryKey: ["approval-group-users", groupData.id],
    queryFn: async () => {
      const res = await getApprovalGroupsUsersAction({ id: groupData.id });
      if (!res.success || !res.data) return groupData.members;

      const list = extractGroupUsers(res.data);

      return list
        .filter((u) => u.isDeleted !== true)
        .map((u) => {
          const userObj = u.user;
          const fullName = userObj
            ? `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim()
            : "Unknown Member";

          return {
            id: u.userId || u.id || "",
            email: userObj?.email || u.email || "N/A",
            fullName: fullName || "Unknown Member",
          } as Member;
        });
    },
    enabled: !!groupData.id,
  });

  const { data: orgUsers = [], isLoading: isUsersLoading } = useQuery({
    queryKey: ["organization-users", groupData.organizationId],
    queryFn: async () => {
      if (!groupData.organizationId) return [] as OrgUserApi[];
      const res = await getUsersAction({
        organizationId: groupData.organizationId,
        pageSize: 100,
      });
      return res.success ? ((res.data || []) as OrgUserApi[]) : [];
    },
    enabled: !!groupData.organizationId,
  });

  const userOptions: UserOption[] = useMemo(() => {
    return orgUsers.map((u) => ({
      id: u.id || u.userId || "",
      name:
        `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
        u.email ||
        "Unnamed User",
      email: u.email || "",
    }));
  }, [orgUsers]);

  const initialMemberIds = useMemo(
    () => currentMembers.map((m) => m.id),
    [currentMembers],
  );
  const isLoadingContext = isMembersLoading || isUsersLoading;

  const handleSubmit = async (values: FormValues, resetForm: () => void) => {
    setIsPending(true);
    try {
      const payload: editApprovalGroupPayload = {
        id: values.id,
        name: values.name,
        defaultApproverUserId: values.defaultApproverUserId,
        organizationId: values.organizationId,
        groupMembersUserIds: values.groupMembersUserIds,
      };

      const res = await editApprovalGroup(payload);

      if (res.success) {
        toast.success(
          res.message || "Approval workflow group updated successfully!",
        );
        resetForm();
        onSuccessClose?.(res.message);
      } else {
        toast.error(res.message || "Failed to save updates to the server.");
      }
    } catch (err: unknown) {
      console.error("Submission error:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while saving.",
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold tracking-tight text-[var(--pt-text)]">
          Update Approval Group
        </h2>
        <p className="mt-0.5 text-xs text-[var(--pt-muted)]">
          Modify group names, change member rosters, or reassign fallback
          approvers.
        </p>
      </div>

      <Formik<FormValues>
        initialValues={{
          id: groupData.id,
          name: groupData.name,
          groupMembersUserIds: initialMemberIds,
          defaultApproverUserId: groupData.defaultApproverId || "",
          organizationId: groupData.organizationId || "",
        }}
        validationSchema={FormSchema}
        enableReinitialize
        onSubmit={(values, { resetForm }) => handleSubmit(values, resetForm)}
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleBlur,
          handleChange,
          isValid,
          dirty,
        }) => {
          const filteredUsers = userOptions.filter((user) =>
            `${user.name} ${user.email}`
              .toLowerCase()
              .includes(searchQuery.toLowerCase()),
          );

          const toggleMember = (id: string) => {
            const next = values.groupMembersUserIds.includes(id)
              ? values.groupMembersUserIds.filter((m) => m !== id)
              : [...values.groupMembersUserIds, id];
            setFieldValue("groupMembersUserIds", next);
          };

          return (
            <Form className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="name"
                  className="block text-xs font-bold text-[var(--pt-text)]"
                >
                  Group Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter a name"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full rounded-xl border bg-[var(--pt-surface-hover)] p-3 text-sm text-[var(--pt-text)] outline-none transition-all focus:bg-[var(--pt-surface)] focus:ring-2 focus:ring-[var(--pt-accent-soft)] ${
                    touched.name && errors.name
                      ? "border-red-500 focus:border-red-500"
                      : "border-[var(--pt-border)] focus:border-[var(--pt-accent)]"
                  }`}
                />
                {touched.name && errors.name && (
                  <p className="mt-1 text-xs font-semibold text-red-500">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[var(--pt-text)]">
                  Group Members
                </label>

                <div className="relative">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pt-muted)]" />
                  <input
                    type="text"
                    placeholder="Find a member by name or email"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-2.5 pr-3 pl-9 text-sm text-[var(--pt-text)] outline-none transition-all placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:bg-[var(--pt-surface)]"
                  />
                </div>

                {values.groupMembersUserIds.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {values.groupMembersUserIds.map((id) => {
                      const user = userOptions.find((u) => u.id === id);
                      if (!user) return null;
                      return (
                        <div
                          key={id}
                          className="inline-flex items-center rounded-full border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] px-3 py-1 text-sm"
                        >
                          <span className="font-normal text-[var(--pt-text)]">
                            {user.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleMember(id)}
                            className="ml-1.5 text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  className={`overflow-hidden rounded-xl border ${
                    touched.groupMembersUserIds && errors.groupMembersUserIds
                      ? "border-red-500"
                      : "border-[var(--pt-border)]"
                  }`}
                >
                  {isLoadingContext ? (
                    <div className="flex items-center justify-center py-8 text-[var(--pt-muted)]">
                      <Loader2 className="animate-spin" size={18} />
                    </div>
                  ) : (
                    <div className="max-h-[220px] divide-y divide-[var(--pt-border)] overflow-y-auto">
                      {filteredUsers.length === 0 ? (
                        <p className="py-6 text-center text-xs text-[var(--pt-muted)]">
                          No users found.
                        </p>
                      ) : (
                        filteredUsers.map((user) => {
                          const isChecked = values.groupMembersUserIds.includes(
                            user.id,
                          );
                          return (
                            <div
                              key={user.id}
                              onClick={() => toggleMember(user.id)}
                              className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors ${
                                isChecked
                                  ? "bg-[var(--pt-accent-soft)]"
                                  : "hover:bg-[var(--pt-surface-hover)]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                readOnly
                                className="h-4 w-4 shrink-0 rounded border-[var(--pt-border)] text-[var(--pt-accent)]"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[var(--pt-text)]">
                                  {user.name}
                                </p>
                                {user.email && (
                                  <p className="truncate text-[11px] text-[var(--pt-muted)]">
                                    {user.email}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
                {touched.groupMembersUserIds && errors.groupMembersUserIds && (
                  <p className="mt-1 text-xs font-semibold text-red-500">
                    {typeof errors.groupMembersUserIds === "string"
                      ? errors.groupMembersUserIds
                      : ""}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="defaultApproverUserId"
                  className="block text-xs font-bold text-[var(--pt-text)]"
                >
                  Default Approver
                </label>
                <select
                  id="defaultApproverUserId"
                  name="defaultApproverUserId"
                  value={values.defaultApproverUserId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isLoadingContext}
                  className={`w-full rounded-xl border bg-[var(--pt-surface-hover)] p-3 text-sm text-[var(--pt-text)] outline-none transition-all focus:bg-[var(--pt-surface)] focus:ring-2 focus:ring-[var(--pt-accent-soft)] ${
                    touched.defaultApproverUserId &&
                    errors.defaultApproverUserId
                      ? "border-red-500 focus:border-red-500"
                      : "border-[var(--pt-border)] focus:border-[var(--pt-accent)]"
                  }`}
                >
                  <option value="" disabled>
                    Select default approver
                  </option>
                  {userOptions.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
                {touched.defaultApproverUserId &&
                  errors.defaultApproverUserId && (
                    <p className="mt-1 text-xs font-semibold text-red-500">
                      {errors.defaultApproverUserId}
                    </p>
                  )}
              </div>

              <button
                type="submit"
                disabled={!isValid || !dirty || isPending}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-4 py-3 text-sm font-bold text-[var(--pt-btn-primary-text)] shadow-sm transition-all hover:bg-[var(--pt-btn-primary-hover)] disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--pt-btn-primary-text)] border-t-transparent" />
                    Updating Group...
                  </>
                ) : (
                  "Update Group"
                )}
              </button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
