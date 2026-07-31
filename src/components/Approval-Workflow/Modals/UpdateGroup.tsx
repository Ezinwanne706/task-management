"use client";

import React, { useMemo, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Search, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { editApprovalGroup, editApprovalGroupPayload } from "@/actions/approvalWorkflow/putApprovalWorkflow";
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

// Matches the exact shape built by ApprovalWorkflowBody.tsx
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

export default function UpdateGroup({ groupData, onSuccessClose }: UpdateGroupProps) {
  const [isPending, setIsPending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: currentMembers = groupData.members, isLoading: isMembersLoading } = useQuery({
    queryKey: ["approval-group-users", groupData.id],
    queryFn: async () => {
      const res = await getApprovalGroupsUsersAction({ id: groupData.id });
      if (!res.success || !res.data) return groupData.members;

      const rawUsers = res.data?.approvalGroupUsers || (Array.isArray(res.data) ? res.data : []);
      const list = Array.isArray(rawUsers) ? rawUsers : [];

      return list
        .filter((u: any) => u.isDeleted !== true)
        .map((u: any) => {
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
      if (!groupData.organizationId) return [];
      const res = await getUsersAction({ organizationId: groupData.organizationId, pageSize: 100 });
      return res.success ? (res.data || []) : [];
    },
    enabled: !!groupData.organizationId,
  });

  const userOptions: UserOption[] = useMemo(() => {
    return orgUsers.map((u: any) => ({
      id: u.id || u.userId,
      name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email || "Unnamed User",
      email: u.email || "",
    }));
  }, [orgUsers]);

  const initialMemberIds = useMemo(() => currentMembers.map((m) => m.id), [currentMembers]);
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
        toast.success(res.message || "Approval workflow group updated successfully!");
        resetForm();
        onSuccessClose?.(res.message);
      } else {
        toast.error(res.message || "Failed to save updates to the server.");
      }
    } catch (err: any) {
      console.error("Submission error:", err);
      toast.error(err?.message || "An unexpected error occurred while saving.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Update Approval Group</h2>
        <p className="text-xs text-gray-500 mt-0.5">Modify group names, change member rosters, or reassign fallback approvers.</p>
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
            `${user.name} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase())
          );

          const toggleMember = (id: string) => {
            const next = values.groupMembersUserIds.includes(id)
              ? values.groupMembersUserIds.filter((m) => m !== id)
              : [...values.groupMembersUserIds, id];
            setFieldValue("groupMembersUserIds", next);
          };

          return (
            <Form className="space-y-5">
              {/* 1. Group Name */}
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-xs font-bold text-gray-700 block">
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
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-50 ${
                    touched.name && errors.name
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-blue-500"
                  }`}
                />
                {touched.name && errors.name && (
                  <p className="text-xs font-semibold text-red-500 mt-1">{errors.name}</p>
                )}
              </div>

              {/* 2. Group Members Picker — searchable checkbox list, no ctrl/cmd needed */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">
                  Group Members
                </label>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Find a member by name or email"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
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
                          className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-sm"
                        >
                          <span className="text-gray-950 font-normal">{user.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleMember(id)}
                            className="ml-1.5 text-gray-500"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  className={`border rounded-xl overflow-hidden ${
                    touched.groupMembersUserIds && errors.groupMembersUserIds
                      ? "border-red-500"
                      : "border-gray-200"
                  }`}
                >
                  {isLoadingContext ? (
                    <div className="py-8 flex items-center justify-center text-gray-400">
                      <Loader2 className="animate-spin" size={18} />
                    </div>
                  ) : (
                    <div className="max-h-[220px] overflow-y-auto divide-y divide-gray-50">
                      {filteredUsers.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-6">No users found.</p>
                      ) : (
                        filteredUsers.map((user) => {
                          const isChecked = values.groupMembersUserIds.includes(user.id);
                          return (
                            <div
                              key={user.id}
                              onClick={() => toggleMember(user.id)}
                              className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
                                isChecked ? "bg-blue-50" : "hover:bg-gray-50"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                readOnly
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-900 truncate">{user.name}</p>
                                {user.email && (
                                  <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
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
                  <p className="text-xs font-semibold text-red-500 mt-1">
                    {typeof errors.groupMembersUserIds === "string" ? errors.groupMembersUserIds : ""}
                  </p>
                )}
              </div>

              {/* 3. Default Fallback Approver — now populated + pre-selected correctly */}
              <div className="space-y-1.5">
                <label htmlFor="defaultApproverUserId" className="text-xs font-bold text-gray-700 block">
                  Default Approver
                </label>
                <select
                  id="defaultApproverUserId"
                  name="defaultApproverUserId"
                  value={values.defaultApproverUserId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isLoadingContext}
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-50 ${
                    touched.defaultApproverUserId && errors.defaultApproverUserId
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-blue-500"
                  }`}
                >
                  <option value="" disabled>Select default approver</option>
                  {userOptions.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
                {touched.defaultApproverUserId && errors.defaultApproverUserId && (
                  <p className="text-xs font-semibold text-red-500 mt-1">{errors.defaultApproverUserId}</p>
                )}
              </div>

              {/* 4. Action Trigger Button */}
              <button
                type="submit"
                disabled={!isValid || !dirty || isPending}
                className="w-full mt-4 py-3 px-4 bg-black text-white font-bold text-sm rounded-xl shadow-sm hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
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

// import React, { useMemo, useState } from "react";
// import { Formik, Form } from "formik";
// import * as Yup from "yup";
// import { useMutation, useQuery } from "@tanstack/react-query";
// import { closeModal, showToast } from "@/utils";
// import FormInput from "@/components/Inputs/FormInput";
// import CustomSelect from "@/components/Inputs/CustomSelect";
// import CustomButton from "@/components/CustomButton";
// import Loader from "@/components/Loader";
// import MultiSelectDatalist from "@/components/Inputs/MultiSelectDatalist";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/store";
// import { getSpecificOrgUsers } from "@/actions/users/getSpecificOrgUsers";
// import { Users } from "@/components/Users/UsersBody";
// import { ApprovalGroup } from "../ApprovalWorkflowBody";
// import { updateApprovalWorkflowGroup } from "@/actions/approval-workflow/approvalGroup/updateApprovalWorkflowGroup";

// const FormSchema = Yup.object().shape({
//   name: Yup.string()
//     .required("Group Name is required")
//     .max(50, "Group Name must be at most 50 characters"),
//   groupMembersUserIds: Yup.array().min(
//     1,
//     "At least one group member is required",
//   ),
//   defaultApproverUserId: Yup.string().required("Default Approver is required"),
// });

// interface FormValues {
//   id: string;
//   name: string;
//   groupMembersUserIds: string[];
//   defaultApproverUserId: string;
//   organizationId: string;
// }

// interface CreateGroupProps {
//   modalId: string;
//   refetch: () => void;
//   groupData: ApprovalGroup;
// }

// const PageSize = 20;

// const UpdateGroup = ({ modalId, refetch, groupData }: CreateGroupProps) => {
//   const { loggedInUser } = useSelector((state: RootState) => state.auth);
//   const [currentPage] = useState<number>(1);
//   const [filters] = useState<{ [key: string]: string }>({});

//   const { data, refetch: refetchData } = useQuery({
//     queryKey: ["getAllUsers", currentPage, filters],
//     queryFn: () =>
//       getSpecificOrgUsers({
//         organizationId: loggedInUser?.organizationId || "",
//         pagenumber: currentPage,
//         pagesize: PageSize,
//         filters,
//       }),
//     staleTime: 5 * 60 * 1000,
//     gcTime: 10 * 60 * 1000,
//   });

//   const { mutate: updateGroupMutation, isPending } = useMutation({
//     mutationFn: updateApprovalWorkflowGroup,
//     onSuccess: (data) => {
//       refetchData();
//       refetch();
//       showToast("success", data.message);
//       closeModal(modalId);
//     },
//     onError: (error: Error) => {
//       closeModal(modalId);
//       showToast("error", error.message);
//     },
//   });

//   const userOptions = useMemo(() => {
//     if (!data?.items) return [];
//     return data.items.map((user: Users, index: number) => ({
//       label: `${user.firstName} ${user.lastName}`,
//       value: user.id,
//       position: index,
//     }));
//   }, [data?.items]);

//   const handleSubmit = (values: FormValues, resetForm: () => void) => {
//     updateGroupMutation(values, {
//       onSuccess: () => {
//         resetForm();
//       },
//     });
//   };

//   return (
//     <Formik
//       initialValues={{
//         id: groupData.id,
//         name: groupData.name,
//         groupMembersUserIds: groupData.members.map((member) => member.id) || [],
//         defaultApproverUserId: groupData.defaultApproverId || "",
//         organizationId: loggedInUser?.organizationId || "",
//       }}
//       validationSchema={FormSchema}
//       enableReinitialize
//       onSubmit={(values, { resetForm }) => handleSubmit(values, resetForm)}
//     >
//       {({
//         values,
//         errors,
//         touched,
//         setFieldValue,
//         handleChange,
//         handleBlur,
//         isValid,
//         dirty,
//       }) => (
//         <Form className="w-full flex flex-col gap-3">
//           <FormInput
//             prefixIcon="lucide:text"
//             labelText="Group Name"
//             inputPlaceholder="Enter a name"
//             inputType="text"
//             name="name"
//             inputLabelStyle={`rounded-lg ${
//               touched.name && errors.name
//                 ? "border-2 border-primary-700 dark:border-primary-700"
//                 : ""
//             }`}
//             prefixIconStyle={`${
//               touched.name && errors.name
//                 ? "text-primary-700 h-5 w-5"
//                 : "h-5 w-5"
//             }`}
//             value={values.name}
//             onChange={handleChange("name")}
//             onBlur={handleBlur("name")}
//             errors={touched.name && errors.name}
//           />

//           <MultiSelectDatalist
//             labelText="Add Group Members"
//             name="groupMembersUserIds"
//             values={values.groupMembersUserIds}
//             onChange={(selectedValues: string[]) => {
//               setFieldValue("groupMembersUserIds", selectedValues);
//             }}
//             onBlur={handleBlur("groupMembersUserIds")}
//             optionText="Search Users"
//             options={userOptions}
//             errors={
//               touched.groupMembersUserIds &&
//               typeof errors.groupMembersUserIds === "string"
//                 ? errors.groupMembersUserIds
//                 : undefined
//             }
//             prefixIcon="mdi:account"
//             prefixIconStyle={
//               touched.groupMembersUserIds && errors.groupMembersUserIds
//                 ? "text-primary-700 h-5 w-5"
//                 : "h-5 w-5"
//             }
//           />

//           <CustomSelect
//             labelText="Default Approver"
//             name="defaultApproverUserId"
//             prefixIcon="radix-icons:avatar"
//             prefixIconStyle={
//               touched.defaultApproverUserId && errors.defaultApproverUserId
//                 ? "text-primary-700 h-5 w-5"
//                 : "h-5 w-5"
//             }
//             optionText="Select default approver"
//             options={userOptions}
//             value={values.defaultApproverUserId}
//             onChange={handleChange("defaultApproverUserId")}
//             onBlur={handleBlur("defaultApproverUserId")}
//             errors={
//               touched.defaultApproverUserId && errors.defaultApproverUserId
//             }
//           />

//           <CustomButton
//             buttonType="submit"
//             buttonTitle={
//               isPending ? (
//                 <Loader width={20} height={20} bodyStyle="bg-transparent" />
//               ) : (
//                 "Update Group"
//               )
//             }
//             disabled={!isValid || !dirty || isPending}
//             style="w-full bg-red-600 text-white hover:bg-red-700 mt-4"
//           />
//         </Form>
//       )}
//     </Formik>
//   );
// };

// export default UpdateGroup;
