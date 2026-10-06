"use client";

import React, { useMemo } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Loader2, X } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CreateApprovalGroupAction } from "@/actions/approvalWorkflow/postApprovalWorkflow";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { useUser } from "@/context/UserContext";
import toast from "react-hot-toast";

// Form validation criteria schema rules
const FormSchema = Yup.object().shape({
  name: Yup.string()
    .required("Group Name is required")
    .matches(
      /^(?!.*[ '-]{2})[A-Za-z]+([ '-]?[A-Za-z]+)*$/,
      "Invalid Group name syntax. Use text characters only.",
    )
    .min(2, "Group name is too short")
    .max(50, "Group Name must be at most 50 characters"),
  groupMembersUserIds: Yup.array().min(
    1,
    "At least one group member must be selected",
  ),
  defaultApproverUserId: Yup.string().required(
    "Default Approver assignment is required",
  ),
});

interface FormValues {
  name: string;
  groupMembersUserIds: string[];
  defaultApproverUserId: string;
}

interface CreateGroupProps {
  onSuccessClose?: () => void;
}

export default function CreateGroup({ onSuccessClose }: CreateGroupProps) {
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  // 1. Fetch organisation users using TanStack Query
  const { data: dbUsers = [], isLoading: isUsersQueryLoading } = useQuery({
    queryKey: ["organization-users", organizationId],
    queryFn: async () => {
      const response = await getUsersAction({ pageSize: 100, organizationId });
      if (response.success && Array.isArray(response.data)) {
        return response.data;
      }
      return [];
    },
    // Only fire request if organizationId context exists
    enabled: !!organizationId,
  });

  // 2. Keep ONLY users within the same organisation (safety net on top of the server filter)
  const organizationUsers = useMemo(() => {
    if (!organizationId) return [];
    return dbUsers.filter(
      (u: User) => String(u.organizationId) === String(organizationId),
    );
  }, [dbUsers, organizationId]);

  // TanStack Query Mutation Layer Setup
  const { mutate, isPending } = useMutation({
    mutationFn: async (payload: {
      name: string;
      defaultApproverUserId: string;
      organizationId: string;
      groupMembersUserIds: string[];
    }) => {
      const response = await CreateApprovalGroupAction(payload);
      if (!response.success) {
        throw new Error("API Execution Interruption");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("Approval Group created successfully!");
      if (onSuccessClose) onSuccessClose();
    },
    onError: (error) => {
      console.error("Group creation request failure details:", error);
      toast.error("Failed to create approval group. Please try again.");
    },
  });

  const handleCreateGroup = (values: FormValues, resetForm: () => void) => {
    if (!organizationId) {
      toast.error("User session mismatch: Organization identifier missing.");
      return;
    }

    const payload = {
      name: values.name,
      defaultApproverUserId: values.defaultApproverUserId,
      organizationId,
      groupMembersUserIds: values.groupMembersUserIds,
    };

    mutate(payload, {
      onSuccess: () => {
        resetForm();
      },
    });
  };

  const showLoadingState = isUserLoading || isUsersQueryLoading;

  if (showLoadingState) {
    return (
      <div className="w-full max-w-md mx-auto p-6 flex items-center justify-center gap-2 bg-white rounded-2xl border border-gray-100 shadow-xs">
        <Loader2 size={16} className="animate-spin text-gray-500" />
        <span className="text-xs text-gray-500 font-medium">
          Synchronizing organization profiles...
        </span>
      </div>
    );
  }

  // Fallback state if session missing
  if (!organizationId) {
    return (
      <div className="w-full max-w-md mx-auto p-6 text-center text-xs text-gray-500 bg-white rounded-2xl border border-gray-100 shadow-xs">
        No active organization profile found. Please re-authenticate your
        account session.
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-xs">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">
          Create Approval Group
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Configure team workflows and assign default item approvers.
        </p>
      </div>

      <Formik<FormValues>
        initialValues={{
          name: "",
          groupMembersUserIds: [],
          defaultApproverUserId: "",
        }}
        validationSchema={FormSchema}
        onSubmit={(values, { resetForm }) =>
          handleCreateGroup(values, resetForm)
        }
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleChange,
          handleBlur,
          isValid,
          dirty,
        }) => {
          const handleAddMember = (userId: string) => {
            if (!userId || values.groupMembersUserIds.includes(userId)) return;
            setFieldValue("groupMembersUserIds", [
              ...values.groupMembersUserIds,
              userId,
            ]);
          };

          const handleRemoveMember = (userId: string) => {
            setFieldValue(
              "groupMembersUserIds",
              values.groupMembersUserIds.filter((id) => id !== userId),
            );
            // If the removed member was the default approver, clear that choice
            if (values.defaultApproverUserId === userId) {
              setFieldValue("defaultApproverUserId", "");
            }
          };

          // Users not yet added: options for the "Add Group Members" dropdown
          const availableDropdownUsers = organizationUsers.filter(
            (user) => !values.groupMembersUserIds.includes(String(user.id)),
          );

          // Users already added: the only options for "Default Approver"
          const selectedMembers = organizationUsers.filter((user) =>
            values.groupMembersUserIds.includes(String(user.id)),
          );

          return (
            <Form className="space-y-5">
              {/* 1. Group Name Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="name"
                  className="text-xs font-bold text-gray-700 block"
                >
                  Group Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter an identification name..."
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isPending}
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 ${
                    touched.name && errors.name
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-black"
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                />
                {touched.name && errors.name && (
                  <p className="text-xs font-semibold text-red-500 mt-1">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* 2. Group Members Multi-Select */}
              <div className="space-y-1.5">
                <label
                  htmlFor="memberAdderSelect"
                  className="text-xs font-bold text-gray-700 block"
                >
                  Add Group Members
                </label>
                <select
                  id="memberAdderSelect"
                  value=""
                  disabled={isPending}
                  onChange={(e) => {
                    handleAddMember(e.target.value);
                    e.target.value = "";
                  }}
                  className="w-full p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <option value="" disabled>
                    Choose a member to add...
                  </option>
                  {availableDropdownUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()}
                    </option>
                  ))}
                </select>

                {/* Selected member badges */}
                {values.groupMembersUserIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {values.groupMembersUserIds.map((userId) => {
                      const matchedUser = organizationUsers.find(
                        (u) => String(u.id) === String(userId),
                      );
                      return (
                        <span
                          key={userId}
                          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 bg-black text-white rounded-lg text-xs font-bold transition-all animate-in fade-in zoom-in-95 duration-100"
                        >
                          {matchedUser
                            ? `${matchedUser.firstName ?? ""} ${matchedUser.lastName ?? ""}`.trim()
                            : "Unknown User"}
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleRemoveMember(userId)}
                            className="p-0.5 rounded-md hover:bg-white/20 transition-colors text-white/80 hover:text-white disabled:cursor-not-allowed"
                          >
                            <X size={12} strokeWidth={2.5} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {touched.groupMembersUserIds && errors.groupMembersUserIds && (
                  <p className="text-xs font-semibold text-red-500 mt-1">
                    {typeof errors.groupMembersUserIds === "string"
                      ? errors.groupMembersUserIds
                      : ""}
                  </p>
                )}
              </div>

              {/* 3. Default Approver: only members already added to the group */}
              <div className="space-y-1.5">
                <label
                  htmlFor="defaultApproverUserId"
                  className="text-xs font-bold text-gray-700 block"
                >
                  Default Approver
                </label>
                <select
                  id="defaultApproverUserId"
                  name="defaultApproverUserId"
                  value={values.defaultApproverUserId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isPending || selectedMembers.length === 0}
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 ${
                    touched.defaultApproverUserId &&
                    errors.defaultApproverUserId
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-black"
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  <option value="" disabled>
                    {selectedMembers.length === 0
                      ? "Add group members first"
                      : "Select default approver"}
                  </option>
                  {selectedMembers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()}
                    </option>
                  ))}
                </select>
                {touched.defaultApproverUserId &&
                  errors.defaultApproverUserId && (
                    <p className="text-xs font-semibold text-red-500 mt-1">
                      {errors.defaultApproverUserId}
                    </p>
                  )}
              </div>

              {/* 4. Submission Button */}
              <button
                type="submit"
                disabled={!isValid || !dirty || isPending}
                className="w-full mt-4 py-3 px-4 bg-black hover:bg-gray-800 text-white font-bold text-sm rounded-xl shadow-xs active:scale-[0.99] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Create Group"
                )}
              </button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}