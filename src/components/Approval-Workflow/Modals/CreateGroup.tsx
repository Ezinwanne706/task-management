"use client";

import React, { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Loader2, X } from "lucide-react";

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
  defaultApproverUserId: Yup.string().required("Default Approver assignment is required"),
});

interface FormValues {
  name: string;
  groupMembersUserIds: string[];
  defaultApproverUserId: string;
}

interface CreateGroupProps {
  onSuccessClose?: () => void;
}

// Static client-side placeholder list framework data
const DUMMY_USERS = [
  { id: "user-1", name: "Chinedum Odii" },
  { id: "user-2", name: "Bukola Alawiye" },
  { id: "user-3", name: "Odulu Amos" },
  { id: "user-4", name: "Jane Doe" },
];

export default function CreateGroup({ onSuccessClose }: CreateGroupProps) {
  const [isPending, setIsPending] = useState(false);

  const handleCreateGroup = (values: FormValues, resetForm: () => void) => {
    setIsPending(true);

    // Simulate simple client process layout timeline latency delay
    setTimeout(() => {
      console.log("Form Submission Success! Values payload:", values);
      setIsPending(false);
      resetForm();
      if (onSuccessClose) onSuccessClose();
      alert("Approval Group created successfully!");
    }, 800);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-xs">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Create Approval Group</h2>
        <p className="text-xs text-gray-500 mt-0.5">Configure team workflows and assign default item approvers.</p>
      </div>

      {/* Explicitly bound FormValues interface here */}
      <Formik<FormValues>
        initialValues={{
          name: "",
          groupMembersUserIds: [],
          defaultApproverUserId: "",
        }}
        validationSchema={FormSchema}
        onSubmit={(values, { resetForm }) => handleCreateGroup(values, resetForm)}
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

          // Add user badge click helper safely typed
          const handleAddMember = (userId: string) => {
            if (!userId || values.groupMembersUserIds.includes(userId)) return;
            setFieldValue("groupMembersUserIds", [...values.groupMembersUserIds, userId]);
          };

          // Remove user badge click helper safely typed
          const handleRemoveMember = (userId: string) => {
            setFieldValue(
              "groupMembersUserIds",
              values.groupMembersUserIds.filter((id) => id !== userId)
            );
          };

          // Exclude already added users from the dropdown list selection
          const availableUsers = DUMMY_USERS.filter(
            (user) => !values.groupMembersUserIds.includes(user.id)
          );

          return (
            <Form className="space-y-5">
              {/* 1. Group Name Input */}
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-xs font-bold text-gray-700 block">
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
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 ${
                    touched.name && errors.name
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-black"
                  }`}
                />
                {touched.name && errors.name && (
                  <p className="text-xs font-semibold text-red-500 mt-1">{errors.name}</p>
                )}
              </div>

              {/* 2. Group Members Multi-Select Dropdown Adder Component */}
              <div className="space-y-1.5">
                <label htmlFor="memberAdderSelect" className="text-xs font-bold text-gray-700 block">
                  Add Group Members
                </label>
                <select
                  id="memberAdderSelect"
                  value=""
                  onChange={(e) => {
                    handleAddMember(e.target.value);
                    e.target.value = ""; // Instantly clear selection value
                  }}
                  className="w-full p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5"
                >
                  <option value="" disabled>Choose a member to add...</option>
                  {availableUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>

                {/* Selected Active Badges Row display */}
                {values.groupMembersUserIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {values.groupMembersUserIds.map((userId) => {
                      const matchedUser = DUMMY_USERS.find((u) => u.id === userId);
                      return (
                        <span
                          key={userId}
                          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 bg-black text-white rounded-lg text-xs font-bold transition-all animate-in fade-in zoom-in-95 duration-100"
                        >
                          {matchedUser?.name}
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(userId)}
                            className="p-0.5 rounded-md hover:bg-white/20 transition-colors text-white/80 hover:text-white"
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
                    {typeof errors.groupMembersUserIds === "string" ? errors.groupMembersUserIds : ""}
                  </p>
                )}
              </div>

              {/* 3. Default Approver Single Select Dropdown */}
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
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 ${
                    touched.defaultApproverUserId && errors.defaultApproverUserId
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-black"
                  }`}
                >
                  <option value="" disabled>Select default approver</option>
                  {DUMMY_USERS.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
                {touched.defaultApproverUserId && errors.defaultApproverUserId && (
                  <p className="text-xs font-semibold text-red-500 mt-1">{errors.defaultApproverUserId}</p>
                )}
              </div>

              {/* 4. Submission Button Module Container */}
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

// import React, { useMemo, useState } from "react";
// import { Formik, Form } from "formik";
// import * as Yup from "yup";

// import { useMutation, useQuery } from "@tanstack/react-query";
// import { createApprovalWorkflowGroup } from "@/actions/approval-workflow/approvalGroup/createApprovalWorkflowGroup";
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

// const FormSchema = Yup.object().shape({
//   name: Yup.string()
//     .required("Group Name is required")
//     .matches(
//       /^(?!.*[ '-]{2})[A-Za-z]+([ '-]?[A-Za-z]+)*$/,
//       "Invalid Group name",
//     )
//     .min(2, "Group name is too short")

//     .max(50, "Group Name must be at most 50 characters"),
//   groupMembersUserIds: Yup.array().min(
//     1,
//     "At least one group member is required",
//   ),
//   defaultApproverUserId: Yup.string().required("Default Approver is required"),
// });

// interface FormValues {
//   name: string;
//   groupMembersUserIds: string[];
//   defaultApproverUserId: string;
//   organizationId: string;
// }

// interface CreateGroupProps {
//   modalId: string;
//   refetch: () => void;
// }

// const PageSize = 20;

// const CreateGroup = ({ modalId, refetch }: CreateGroupProps) => {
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

//   const { mutate: createGroupMutation, isPending } = useMutation({
//     mutationFn: createApprovalWorkflowGroup,
//     onSuccess: (data) => {
//       refetchData();
//       refetch();
//       closeModal(modalId);
//       showToast("success", data.message);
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

//   const handleCreateGroup = (values: FormValues, resetForm: () => void) => {
//     createGroupMutation(values, {
//       onSuccess: () => {
//         resetForm();
//       },
//     });
//   };

//   return (
//     <Formik
//       initialValues={{
//         name: "",
//         groupMembersUserIds: [],
//         defaultApproverUserId: "",
//         organizationId: loggedInUser?.organizationId || "",
//       }}
//       validationSchema={FormSchema}
//       onSubmit={(values, { resetForm }) => handleCreateGroup(values, resetForm)}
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
//             inputLabelStyle={`rounded-lg transition-all ${
//               touched.name && errors.name
//                 ? "border-2 border-primary-700 dark:border-primary-700"
//                 : ""
//             }`}
//             prefixIconStyle={`transition-all ${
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
//           />

//           <CustomSelect
//             labelText="Default Approver"
//             name="defaultApproverUserId"
//             prefixIcon="radix-icons:avatar"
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
//                 "Create Group"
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

// export default CreateGroup;
