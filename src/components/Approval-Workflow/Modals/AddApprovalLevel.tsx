"use client";

import React, { useMemo, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Loader2, X } from "lucide-react";

const FormSchema = Yup.object().shape({
  approvalGroupIds: Yup.array().min(1, "At least one group is required"),
  approvalLevelType: Yup.string().required("Approval level type is required"),
  levelNumbers: Yup.array().of(
    Yup.number()
      .required("Level number is required")
      .min(1, "Level must be at least 1"),
  ),
});

interface FormValues {
  approvalLevelType: string;
  organizationId: string;
  approvalGroupIds: string[];
  levelNumbers: number[];
}

interface CreateApprovalProps {
  onSuccessClose?: () => void;
}

const DUMMY_LEVEL_TYPES = [
  { id: "type-1", name: "Level One" },
  { id: "type-2", name: "Level two" },
  { id: "type-3", name: "Level Three" },
];

const DUMMY_GROUPS = [
  { id: "group-1", name: "Finance & Accounting Group" },
  { id: "group-2", name: "DevOps Infrastructure Team" },
  { id: "group-3", name: "Legal & Compliance Board" },
  { id: "group-4", name: "HR Operations Unit" },
];

export default function AddApprovalLevel({ onSuccessClose }: CreateApprovalProps) {
  const [isPending, setIsPending] = useState(false);

  const approvalLevelOptions = useMemo(() => DUMMY_LEVEL_TYPES, []);
  const approvalGroupOptions = useMemo(() => DUMMY_GROUPS, []);

  const handleCreateLevels = (values: FormValues, resetForm: () => void) => {
    setIsPending(true);

    const approvalGroups = values.approvalGroupIds.map((groupId, index) => ({
      groupId: groupId,
      level: values.levelNumbers[index] || 1,
    }));

    const compiledPayload = {
      approvalLevelType: values.approvalLevelType,
      organizationId: values.organizationId,
      approvalGroups: approvalGroups,
    };

    setTimeout(() => {
      console.log("Mocked Approval Level Payload Structure:", compiledPayload);
      setIsPending(false);
      resetForm();
      if (onSuccessClose) onSuccessClose();
      alert("Approval level configurations submitted successfully!");
    }, 800);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-xs">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Add Approval Level</h2>
        <p className="text-xs text-gray-500 mt-0.5">Map configured groups to custom priority execution queues.</p>
      </div>

      <Formik<FormValues>
        initialValues={{
          approvalLevelType: "",
          approvalGroupIds: [],
          levelNumbers: [],
          organizationId: "dummy-org-id-123",
        }}
        validationSchema={FormSchema}
        onSubmit={(values, { resetForm }) => handleCreateLevels(values, resetForm)}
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
          
          const handleAddGroup = (groupId: string) => {
            if (!groupId || values.approvalGroupIds.includes(groupId)) return;
            
            const updatedIds = [...values.approvalGroupIds, groupId];
            const updatedLevels = [...values.levelNumbers, updatedIds.length];
            
            setFieldValue("approvalGroupIds", updatedIds);
            setFieldValue("levelNumbers", updatedLevels);
          };

          const handleRemoveGroup = (indexToRemove: number) => {
            const updatedIds = values.approvalGroupIds.filter((_, idx) => idx !== indexToRemove);
            const updatedLevels = values.levelNumbers.filter((_, idx) => idx !== indexToRemove);
            
            setFieldValue("approvalGroupIds", updatedIds);
            setFieldValue("levelNumbers", updatedLevels);
          };

          const availableGroups = approvalGroupOptions.filter(
            (group) => !values.approvalGroupIds.includes(group.id)
          );

          return (
            <Form className="space-y-5">
              {/* 1. Level Type Selector */}
              <div className="space-y-1.5">
                <label htmlFor="approvalLevelType" className="text-xs font-bold text-gray-700 block">
                  Level Type
                </label>
                <select
                  id="approvalLevelType"
                  name="approvalLevelType"
                  value={values.approvalLevelType}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 ${
                    touched.approvalLevelType && errors.approvalLevelType
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-black"
                  }`}
                >
                  <option value="" disabled>Select a level type</option>
                  {approvalLevelOptions.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.name}
                    </option>
                  ))}
                </select>
                {touched.approvalLevelType && errors.approvalLevelType && (
                  <p className="text-xs font-semibold text-red-500 mt-1">{errors.approvalLevelType}</p>
                )}
              </div>

              {/* 2. Single-Select Dropdown Adder Control */}
              <div className="space-y-1.5">
                <label htmlFor="groupAdderSelect" className="text-xs font-bold text-gray-700 block">
                  Select Active Groups
                </label>
                <select
                  id="groupAdderSelect"
                  value=""
                  onChange={(e) => {
                    handleAddGroup(e.target.value);
                    e.target.value = ""; 
                  }}
                  className="w-full p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5"
                >
                  <option value="" disabled>Choose a group to add...</option>
                  {availableGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>

                {/* Removable Visual Badges Row Display */}
                {values.approvalGroupIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {values.approvalGroupIds.map((groupId, idx) => {
                      const labelName = approvalGroupOptions.find((g) => g.id === groupId)?.name || "Group";
                      return (
                        <span 
                          key={groupId} 
                          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 bg-black text-white rounded-lg text-xs font-bold transition-all"
                        >
                          {labelName}
                          <button
                            type="button"
                            onClick={() => handleRemoveGroup(idx)}
                            className="p-0.5 rounded-md hover:bg-white/20 transition-colors text-white/80 hover:text-white"
                          >
                            <X size={12} strokeWidth={2.5} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
                
                {touched.approvalGroupIds && errors.approvalGroupIds && (
                  <p className="text-xs font-semibold text-red-500 mt-1">
                    {typeof errors.approvalGroupIds === "string" ? errors.approvalGroupIds : ""}
                  </p>
                )}
              </div>

              {/* 3. Dynamic Workflow Group Levels List Mapper */}
              {values.approvalGroupIds.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">
                    Level Assignation Priority
                  </span>

                  {values.approvalGroupIds.map((groupId, index) => {
                    const matchedGroupLabel = approvalGroupOptions.find((g) => g.id === groupId)?.name || "Selected Group";
                    return (
                      <div key={groupId} className="flex gap-3 items-end bg-gray-50/50 p-3 rounded-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
                        
                        <div className="flex-1 space-y-1">
                          <label className="text-[11px] font-bold text-gray-500">Group Name</label>
                          <input
                            type="text"
                            disabled
                            value={matchedGroupLabel}
                            className="w-full p-2.5 bg-gray-100 border border-gray-200 text-gray-500 rounded-lg text-xs font-medium cursor-not-allowed"
                          />
                        </div>

                        {/* Interactive Level Priority Input Box (Hidden Counters) */}
                        <div className="w-28 space-y-1">
                          <label htmlFor={`level-${index}`} className="text-[11px] font-bold text-gray-700">Level</label>
                          <input
                            id={`level-${index}`}
                            type="number"
                            disabled
                            min="1"
                            step="1"
                            value={values.levelNumbers[index] || ""}
                            onChange={(e) => {
                              const newLevelNumbers = [...values.levelNumbers];
                              newLevelNumbers[index] = parseInt(e.target.value) || 0;
                              setFieldValue("levelNumbers", newLevelNumbers);
                            }}
                            className={`w-full p-2.5 bg-white border rounded-lg text-xs font-bold outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus:ring-2 focus:ring-black/5 ${
                              touched.levelNumbers && Array.isArray(errors.levelNumbers) && errors.levelNumbers[index]
                                ? "border-red-500"
                                : "border-gray-200 focus:border-black"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 4. Action Confirmation Controls */}
              <button
                type="submit"
                disabled={!isValid || !dirty || isPending}
                className="w-full mt-4 py-3 px-4 bg-black hover:bg-gray-800 text-white font-bold text-sm rounded-xl shadow-xs active:scale-[0.99] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  "Create Approval Level"
                )}
              </button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

// import { createApprovalLevel } from "@/actions/approval-workflow/approvalLevel/createApprovalLevel";
// import { getLevelsEnums } from "@/actions/approval-workflow/getLevelsEnums";
// import { RootState } from "@/redux/store";
// import { closeModal, showToast } from "@/utils";
// import { useMutation, useQuery } from "@tanstack/react-query";
// import { Form, Formik } from "formik";
// import * as Yup from "yup";
// import React, { useMemo, useState } from "react";
// import { useSelector } from "react-redux";
// import CustomSelect from "@/components/Inputs/CustomSelect";
// import CustomButton from "@/components/CustomButton";
// import FormInput from "@/components/Inputs/FormInput";
// import Loader from "@/components/Loader";
// import MultiSelectDatalist from "@/components/Inputs/MultiSelectDatalist";
// import { getAllApprovalWorkflows } from "@/actions/approval-workflow/getAllApprovalWorkflows";

// const FormSchema = Yup.object().shape({
//   approvalGroupIds: Yup.array().min(1, "At least one group is required"),
//   approvalLevelType: Yup.string().required("Approval level is required"),
//   levelNumbers: Yup.array().of(
//     Yup.number()
//       .required("Level number is required")
//       .min(1, "Level must be at least 1"),
//   ),
// });

// interface CreateApprovalProps {
//   modalId: string;
//   refetch: () => void;
// }

// interface FormValues {
//   approvalLevelType: string;
//   organizationId: string;
//   approvalGroupIds: string[];
//   levelNumbers: number[];
// }

// export interface ApprovalLevelOptions {
//   id: string;
//   name: string;
// }

// const PageSize = 20;

// const AddApprovalLevel = ({ modalId, refetch }: CreateApprovalProps) => {
//   const { loggedInUser } = useSelector((state: RootState) => state.auth);
//   const [currentPage] = useState<number>(1);
//   const [filters] = useState<{ [key: string]: string }>({});

//   const { data } = useQuery({
//     queryKey: ["getApprovalEnums"],
//     queryFn: () => getLevelsEnums(),
//     staleTime: 5 * 60 * 1000,
//     gcTime: 10 * 60 * 1000,
//   });

//   const { data: groupData } = useQuery({
//     queryKey: ["getGroupData", currentPage, filters],
//     queryFn: () =>
//       getAllApprovalWorkflows({
//         organizationId: loggedInUser?.organizationId || "",
//         pagenumber: currentPage,
//         pagesize: PageSize,
//         filters,
//       }),
//     staleTime: 5 * 60 * 1000,
//     gcTime: 10 * 60 * 1000,
//   });

//   const { mutate: createLevelMutation, isPending } = useMutation({
//     mutationFn: createApprovalLevel,
//     onSuccess: (data) => {
//       refetch();
//       closeModal(modalId);
//       showToast("success", data.message);
//     },
//     onError: (error: Error) => {
//       closeModal(modalId);
//       showToast("error", error.message);
//     },
//   });

//   const approvalGroupOptions = useMemo(() => {
//     if (!groupData?.items) return [];
//     return groupData.items.map(
//       (group: ApprovalLevelOptions, index: number) => ({
//         label: group.name,
//         value: group.id,
//         position: index,
//       }),
//     );
//   }, [groupData?.items]);

//   const approvalLevelOptions = useMemo(() => {
//     if (!data?.items) return [];
//     return data.items.map((level: ApprovalLevelOptions, index: number) => ({
//       label: level.name,
//       value: level.id,
//       position: index,
//     }));
//   }, [data?.items]);

//   const handleCreateLevels = (values: FormValues, resetForm: () => void) => {
//     const approvalGroups = values.approvalGroupIds.map((groupId, index) => ({
//       groupId: groupId,
//       level: values.levelNumbers[index] || 1,
//     }));

//     const createApprovalLevelData = {
//       approvalLevelType: values.approvalLevelType,
//       organizationId: values.organizationId,
//       approvalGroups: approvalGroups,
//     };

//     createLevelMutation(createApprovalLevelData, {
//       onSuccess: () => {
//         resetForm();
//       },
//     });
//   };

//   return (
//     <Formik<FormValues>
//       initialValues={{
//         approvalLevelType: "",
//         approvalGroupIds: [],
//         levelNumbers: [],
//         organizationId: loggedInUser?.organizationId || "",
//       }}
//       validationSchema={FormSchema}
//       onSubmit={(values, { resetForm }) =>
//         handleCreateLevels(values, resetForm)
//       }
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
//           <CustomSelect
//             labelText="Level Type"
//             name="approvalLevelType"
//             prefixIcon="material-symbols:select-check-box-rounded"
//             prefixIconStyle={
//               touched.approvalLevelType && errors.approvalLevelType
//                 ? `text-primary-700 h-5 w-5`
//                 : "h-5 w-5"
//             }
//             optionText="Select a level type"
//             options={approvalLevelOptions}
//             value={values.approvalLevelType}
//             onChange={handleChange("approvalLevelType")}
//             onBlur={handleBlur("approvalLevelType")}
//             errors={touched.approvalLevelType && errors.approvalLevelType}
//           />

//           <MultiSelectDatalist
//             labelText="Add Group"
//             name="approvalGroupIds"
//             values={values.approvalGroupIds}
//             prefixIconStyle={
//               touched.approvalGroupIds && errors.approvalGroupIds
//                 ? `text-primary-700 h-5 w-5`
//                 : "h-5 w-5"
//             }
//             onChange={(selectedValues: string[]) => {
//               setFieldValue("approvalGroupIds", selectedValues);

//               // Set level numbers as [1, 2, 3, ...] based on the index of each selected group
//               const newLevelNumbers = selectedValues.map(
//                 (_, index) => index + 1,
//               );
//               setFieldValue("levelNumbers", newLevelNumbers);
//             }}
//             onBlur={handleBlur("approvalGroupIds")}
//             optionText="Select a group"
//             options={approvalGroupOptions}
//             errors={
//               touched.approvalGroupIds &&
//               typeof errors.approvalGroupIds === "string"
//                 ? errors.approvalGroupIds
//                 : undefined
//             }
//             prefixIcon="mdi:format-list-group-plus"
//           />

//           <div className="space-y-4">
//             {values.approvalGroupIds.map((groupId, index) => (
//               <div
//                 key={index}
//                 className="flex justify-between items-center gap-3"
//               >
//                 <div className="w-1/2">
//                   <FormInput
//                     inputStyle="text-grey-500 dark:text-grey-300"
//                     labelText={`Group`}
//                     inputType="text"
//                     prefixIconStyle="h-5 w-5"
//                     disabled
//                     value={
//                       approvalGroupOptions.find(
//                         (option: {
//                           label: string;
//                           value: string;
//                           position: number;
//                         }) => option.value === groupId,
//                       )?.label || "Selected Group"
//                     }
//                   />
//                 </div>

//                 <div className="w-1/2">
//                   <FormInput
//                     labelText="Approval Level"
//                     name={`levelNumbers[${index}]`}
//                     inputType="number"
//                     inputPlaceholder="Enter level number"
//                     value={values.levelNumbers[index]?.toString() || ""}
//                     onChange={(e) => {
//                       const newLevelNumbers = [...values.levelNumbers];
//                       newLevelNumbers[index] =
//                         parseInt((e.target as HTMLInputElement).value) || 0;
//                       setFieldValue("levelNumbers", newLevelNumbers);
//                     }}
//                     onBlur={handleBlur(`levelNumbers[${index}]`)}
//                     errors={
//                       touched.levelNumbers &&
//                       Array.isArray(errors.levelNumbers) &&
//                       errors.levelNumbers[index]
//                         ? errors.levelNumbers[index]
//                         : undefined
//                     }
//                     step="1"
//                     min="1"
//                   />
//                 </div>
//               </div>
//             ))}
//           </div>

//           <CustomButton
//             buttonType="submit"
//             buttonTitle={
//               isPending ? (
//                 <Loader width={20} height={20} bodyStyle="bg-transparent" />
//               ) : (
//                 "Create Approval Level"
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

// export default AddApprovalLevel;
