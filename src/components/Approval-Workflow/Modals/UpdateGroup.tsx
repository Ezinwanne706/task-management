"use client";

import React, { useMemo, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";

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

interface MemberItem {
  id: string;
  firstName?: string;
  lastName?: string;
}

interface ApprovalGroupBlueprint {
  id: string;
  name: string;
  defaultApproverId: string;
  members: MemberItem[];
}

interface UpdateGroupProps {
  groupData: ApprovalGroupBlueprint;
  onSuccessClose?: () => void;
}

interface FormValues {
  id: string;
  name: string;
  groupMembersUserIds: string[];
  defaultApproverUserId: string;
  organizationId: string;
}

// --- Static Client-Side Stand-in Directories ---
const DUMMY_USERS = [
  { id: "user-1", name: "Chinedum Odii" },
  { id: "user-2", name: "Bukola Alawiye" },
  { id: "user-3", name: "Odulu Amos" },
  { id: "user-4", name: "Jane Doe" },
];

export default function UpdateGroup({ groupData, onSuccessClose }: UpdateGroupProps) {
  const [isPending, setIsPending] = useState(false);

  const userOptions = useMemo(() => DUMMY_USERS, []);

  const handleSubmit = (values: FormValues, resetForm: () => void) => {
    setIsPending(true);

    setTimeout(() => {
      console.log("Mocked Group Update Payload:", values);
      setIsPending(false);
      resetForm();
      if (onSuccessClose) onSuccessClose();
      alert("Approval workflow group updated successfully!");
    }, 800);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Update Approval Group</h2>
        <p className="text-xs text-gray-500 mt-0.5">Modify group names, change member rosters, or reassign fallback approvers.</p>
      </div>

      <Formik<FormValues>
        initialValues={{
          id: groupData.id,
          name: groupData.name,
          groupMembersUserIds: groupData.members.map((member) => member.id) || [],
          defaultApproverUserId: groupData.defaultApproverId || "",
          organizationId: "dummy-org-id-123",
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
          handleChange,
          handleBlur,
          isValid,
          dirty,
        }) => (
          <Form className="space-y-5">
            {/* 1. Group Name input */}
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

            {/* 2. Group Members Multi-Selector Selection Box */}
            <div className="space-y-1.5">
              <label htmlFor="groupMembersUserIds" className="text-xs font-bold text-gray-700 block">
                Add Group Members <span className="text-gray-400 font-normal">(Hold Ctrl/Cmd)</span>
              </label>
              <select
                id="groupMembersUserIds"
                name="groupMembersUserIds"
                multiple
                value={values.groupMembersUserIds}
                onBlur={handleBlur}
                onChange={(e) => {
                  const options = e.target.options;
                  const selectedValues: string[] = [];
                  for (let i = 0; i < options.length; i++) {
                    if (options[i].selected) {
                      selectedValues.push(options[i].value);
                    }
                  }
                  setFieldValue("groupMembersUserIds", selectedValues);
                }}
                className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none min-h-[110px] transition-all focus:bg-white focus:ring-2 focus:ring-blue-50 ${
                  touched.groupMembersUserIds && errors.groupMembersUserIds
                    ? "border-red-500"
                    : "border-gray-200 focus:border-blue-500"
                }`}
              >
                {userOptions.map((user) => (
                  <option key={user.id} value={user.id} className="py-1 px-2 rounded-md">
                    {user.name}
                  </option>
                ))}
              </select>
              {touched.groupMembersUserIds && errors.groupMembersUserIds && (
                <p className="text-xs font-semibold text-red-500 mt-1">
                  {typeof errors.groupMembersUserIds === "string" ? errors.groupMembersUserIds : ""}
                </p>
              )}
            </div>

            {/* 3. Default Fallback Approver Selection Field Dropdown */}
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

            {/* 4. Action Trigger Button Control block */}
            <button
              type="submit"
              disabled={!isValid || !dirty || isPending}
              className="w-full mt-4 py-3 px-4 bg-red-600 text-white font-bold text-sm rounded-xl shadow-sm hover:bg-red-700 active:scale-[0.99] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Updating Group Record...
                </>
              ) : (
                "Update Group"
              )}
            </button>
          </Form>
        )}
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
