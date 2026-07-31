"use client";

import React, { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Loader2, X, CheckCircle2, AlertCircle } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser } from "@/context/UserContext";
import { getApprovalGroupsByOrgAction } from "@/actions/approvalWorkflow/getApprovalWorkflow";
import {
  editApprovalLevel,
  EditApprovalLevelPayload,
  ApprovalLevelType,
} from "@/actions/approvalWorkflow/putApprovalWorkflow";

const LEVEL_TYPE_OPTIONS: { label: string; value: ApprovalLevelType }[] = [
  { label: "Level 1 (ONE_LEVEL)", value: "ONE_LEVEL" },
  { label: "Level 2 (TWO_LEVEL)", value: "TWO_LEVEL" },
  { label: "Level 3 (THREE_LEVEL)", value: "THREE_LEVEL" },
  { label: "Level 4 (FOUR_LEVEL)", value: "FOUR_LEVEL" },
  { label: "Level 5 (FIVE_LEVEL)", value: "FIVE_LEVEL" },
  { label: "Level 6 (SIX_LEVEL)", value: "SIX_LEVEL" },
  { label: "Level 7 (SEVEN_LEVEL)", value: "SEVEN_LEVEL" },
  { label: "Level 8 (EIGHT_LEVEL)", value: "EIGHT_LEVEL" },
  { label: "Level 9 (NINE_LEVEL)", value: "NINE_LEVEL" },
  { label: "Level 10 (TEN_LEVEL)", value: "TEN_LEVEL" },
];

const VALID_LEVEL_VALUES = LEVEL_TYPE_OPTIONS.map((opt) => opt.value);

const FormSchema = Yup.object().shape({
  approvalLevelType: Yup.string()
    .required("Approval level type is required")
    .oneOf(VALID_LEVEL_VALUES, "Invalid approval level type"),
  approvalGroupIds: Yup.array().min(1, "At least one group is required"),
  levelNumbers: Yup.array().of(
    Yup.number()
      .required("Level number is required")
      .min(1, "Level must be at least 1")
  ),
});

interface ApprovalGroupItem {
  id?: string;
  groupId?: string;
  name?: string;
  level: number;
}

interface ApprovalLevelBlueprint {
  id: string;
  approvalLevelType?: ApprovalLevelType | string | number;
  levelType?: string | number;
  approvalGroups?: ApprovalGroupItem[];
  groups?: ApprovalGroupItem[];
}

interface UpdateApprovalProps {
  levelData: ApprovalLevelBlueprint;
  onSuccessClose?: () => void;
}

interface FormValues {
  id: string;
  approvalLevelType: ApprovalLevelType | "";
  organizationId: string;
  approvalGroupIds: string[];
  levelNumbers: number[];
}

// Safely map incoming levelData to a valid ApprovalLevelType string literal
function normalizeLevelType(rawType?: string | number): ApprovalLevelType | "" {
  if (!rawType) return "";
  
  const strVal = String(rawType).trim().toUpperCase();

  // If it's directly one of the enum strings (e.g., "ONE_LEVEL")
  if (VALID_LEVEL_VALUES.includes(strVal as ApprovalLevelType)) {
    return strVal as ApprovalLevelType;
  }

  // Map numeric strings or numbers (e.g., 1 -> "ONE_LEVEL", "2" -> "TWO_LEVEL")
  const numericMap: Record<string, ApprovalLevelType> = {
    "1": "ONE_LEVEL",
    "2": "TWO_LEVEL",
    "3": "THREE_LEVEL",
    "4": "FOUR_LEVEL",
    "5": "FIVE_LEVEL",
    "6": "SIX_LEVEL",
    "7": "SEVEN_LEVEL",
    "8": "EIGHT_LEVEL",
    "9": "NINE_LEVEL",
    "10": "TEN_LEVEL",
  };

  return numericMap[strVal] || "";
}

export default function UpdateApprovalLevel({ levelData, onSuccessClose }: UpdateApprovalProps) {
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId || "";

  const [apiError, setApiError] = useState<string | null>(null);
  const [apiSuccess, setApiSuccess] = useState<string | null>(null);

  const initialGroups = levelData.approvalGroups || levelData.groups || [];
  const initialGroupIds = initialGroups.map((g) => g.groupId || g.id || "");
  const initialLevelNumbers = initialGroups.map((g) => g.level || 1);
  
  // Safely normalize raw input from levelData
  const rawType = levelData.approvalLevelType || levelData.levelType;
  const initialLevelType = normalizeLevelType(rawType);

  // 1. Fetch live approval groups
  const { data: groupOptions = [], isLoading: isGroupsLoading } = useQuery({
    queryKey: ["approval-groups", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const res = await getApprovalGroupsByOrgAction({ organizationId });
      if (!res.success || !res.data) return [];
      const raw = Array.isArray(res.data) ? res.data : [];
      return raw.map((g: any) => ({
        id: g.id || g._id,
        name: g.name || g.groupName || "Unnamed Group",
      }));
    },
    enabled: !isUserLoading && !!organizationId,
  });

  // 2. Submit Mutation
  const updateMutation = useMutation({
    mutationFn: editApprovalLevel,
    onSuccess: (res: any) => {
      if (res?.success || res?.status || res?.statusCode === 200) {
        const successMsg =
          res?.message ||
          res?.data?.message ||
          "Approval level updated successfully!";

        setApiSuccess(successMsg);
        setApiError(null);

        setTimeout(() => {
          if (onSuccessClose) onSuccessClose();
        }, 1200);
      } else {
        const errorMsg =
          res?.message ||
          res?.error ||
          res?.data?.message ||
          "Failed to update approval level. Please check inputs.";

        setApiError(errorMsg);
        setApiSuccess(null);
      }
    },
    onError: (err: any) => {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "An unexpected network error occurred.";

      setApiError(errorMsg);
      setApiSuccess(null);
    },
  });

  const handleUpdateLevels = async (values: FormValues) => {
    setApiError(null);
    setApiSuccess(null);

    const approvalGroups = values.approvalGroupIds.map((groupId, index) => ({
      groupId: groupId,
      level: values.levelNumbers[index] || 1,
    }));

    const compiledPayload: EditApprovalLevelPayload = {
      id: values.id,
      approvalLevelType: values.approvalLevelType as ApprovalLevelType,
      organizationId: values.organizationId || organizationId,
      approvalGroups,
    };

    await updateMutation.mutateAsync(compiledPayload);
  };

  const isPending = updateMutation.isPending;

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-xs">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Update Approval Level</h2>
        <p className="text-xs text-gray-500 mt-0.5">Modify priority rules and workflow paths for your queues.</p>
      </div>

      {apiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2.5 text-xs font-medium text-red-600 animate-in fade-in duration-200">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      {apiSuccess && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-2.5 text-xs font-medium text-emerald-700 animate-in fade-in duration-200">
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>{apiSuccess}</span>
        </div>
      )}

      <Formik<FormValues>
        enableReinitialize
        initialValues={{
          id: levelData.id,
          approvalLevelType: initialLevelType,
          approvalGroupIds: initialGroupIds,
          levelNumbers: initialLevelNumbers,
          organizationId: organizationId,
        }}
        validationSchema={FormSchema}
        onSubmit={(values) => handleUpdateLevels(values)}
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleBlur,
        }) => {
          const handleAddGroup = (groupId: string) => {
            if (!groupId || values.approvalGroupIds.includes(groupId)) return;

            const updatedIds = [...values.approvalGroupIds, groupId];
            const updatedLevels = [...values.levelNumbers, updatedIds.length];

            setFieldValue("approvalGroupIds", updatedIds, true);
            setFieldValue("levelNumbers", updatedLevels, true);
          };

          const handleRemoveGroup = (indexToRemove: number) => {
            const updatedIds = values.approvalGroupIds.filter((_, idx) => idx !== indexToRemove);
            const updatedLevels = values.levelNumbers.filter((_, idx) => idx !== indexToRemove);

            setFieldValue("approvalGroupIds", updatedIds, true);
            setFieldValue("levelNumbers", updatedLevels, true);
          };

          const availableGroups = groupOptions.filter(
            (group) => !values.approvalGroupIds.includes(group.id)
          );

          const isFormReady =
            Boolean(values.approvalLevelType) &&
            values.approvalGroupIds.length > 0 &&
            Boolean(organizationId);

          return (
            <Form className="space-y-5">
              {/* Level Type Selector */}
              <div className="space-y-1.5">
                <label htmlFor="approvalLevelType" className="text-xs font-bold text-gray-700 block">
                  Level Type
                </label>
                <select
                  id="approvalLevelType"
                  name="approvalLevelType"
                  value={values.approvalLevelType}
                  onChange={(e) => {
                    const val = e.target.value as ApprovalLevelType;
                    setFieldValue("approvalLevelType", val, true);
                  }}
                  onBlur={handleBlur}
                  className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 ${
                    touched.approvalLevelType && errors.approvalLevelType
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-black"
                  }`}
                >
                  <option value="" disabled>Select a level type</option>
                  {LEVEL_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {touched.approvalLevelType && errors.approvalLevelType && (
                  <p className="text-xs font-semibold text-red-500 mt-1">{errors.approvalLevelType}</p>
                )}
              </div>

              {/* Tag-style Active Groups Picker */}
              <div className="space-y-1.5">
                <label htmlFor="groupAdderSelect" className="text-xs font-bold text-gray-700 block">
                  Select Active Groups
                </label>
                <select
                  id="groupAdderSelect"
                  value=""
                  disabled={isGroupsLoading || !organizationId}
                  onChange={(e) => {
                    handleAddGroup(e.target.value);
                    e.target.value = "";
                  }}
                  className="w-full p-3 text-sm bg-gray-50 border border-gray-200 rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/5 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="" disabled>
                    {isGroupsLoading ? "Loading approval groups..." : "Choose a group to add..."}
                  </option>
                  {availableGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>

                {values.approvalGroupIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {values.approvalGroupIds.map((groupId, idx) => {
                      const labelName =
                        groupOptions.find((g) => g.id === groupId)?.name ||
                        initialGroups.find((g) => (g.groupId || g.id) === groupId)?.name ||
                        "Group";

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

              {/* Level Assignation Priority Matrix */}
              {values.approvalGroupIds.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">
                    Level Assignation Priority
                  </span>

                  {values.approvalGroupIds.map((groupId, index) => {
                    const matchedGroupLabel =
                      groupOptions.find((g) => g.id === groupId)?.name ||
                      initialGroups.find((g) => (g.groupId || g.id) === groupId)?.name ||
                      "Selected Group";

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

                        <div className="w-28 space-y-1">
                          <label htmlFor={`level-${index}`} className="text-[11px] font-bold text-gray-700">Level</label>
                          <input
                            id={`level-${index}`}
                            type="number"
                            min="1"
                            max="10"
                            step="1"
                            value={values.levelNumbers[index] || ""}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 1;
                              const newLevelNumbers = [...values.levelNumbers];
                              newLevelNumbers[index] = val;
                              setFieldValue("levelNumbers", newLevelNumbers, true);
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

              {/* Submission Button */}
              <button
                type="submit"
                disabled={!isFormReady || isPending}
                className="w-full mt-4 py-3 px-4 bg-black hover:bg-gray-800 text-white font-bold text-sm rounded-xl shadow-xs active:scale-[0.99] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Updating Level Config...
                  </>
                ) : (
                  "Update Approval Level"
                )}
              </button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

// import { getLevelsEnums } from "@/actions/approval-workflow/getLevelsEnums";
// import { RootState } from "@/redux/store";
// import { closeModal, showToast } from "@/utils";
// import { useMutation, useQuery } from "@tanstack/react-query";
// import { Form, Formik } from "formik";
// import * as Yup from "yup";
// import React, { useMemo, useState, useEffect } from "react";
// import { useSelector } from "react-redux";
// import CustomSelect from "@/components/Inputs/CustomSelect";
// import CustomButton from "@/components/CustomButton";
// import FormInput from "@/components/Inputs/FormInput";
// import Loader from "@/components/Loader";
// import MultiSelectDatalist from "@/components/Inputs/MultiSelectDatalist";
// import { getAllApprovalWorkflows } from "@/actions/approval-workflow/getAllApprovalWorkflows";
// import { ApprovalLevelOptions } from "./AddApprovalLevel";
// import { updateApprovalLevel } from "@/actions/approval-workflow/approvalLevel/updateApprovalLevel";
// import { ApprovalLevel } from "../ApprovalLevel";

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
//   levelData: ApprovalLevel;
// }

// interface FormValues {
//   id: string;
//   approvalLevelType: string;
//   organizationId: string;
//   approvalGroupIds: string[];
//   levelNumbers: number[];
// }

// const PageSize = 20;

// const UpdateApprovalLevel = ({
//   modalId,
//   refetch,
//   levelData,
// }: CreateApprovalProps) => {
//   const { loggedInUser } = useSelector((state: RootState) => state.auth);
//   const [currentPage] = useState<number>(1);
//   const [filters] = useState<{ [key: string]: string }>({});
//   const [initialLevelTypeId, setInitialLevelTypeId] = useState<string>("");

//   const { data } = useQuery({
//     queryKey: ["getApprovalUpdateEnums"],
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

//   const { mutate: updateLevelMutation, isPending } = useMutation({
//     mutationFn: updateApprovalLevel,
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

//   useEffect(() => {
//     if (approvalLevelOptions.length > 0 && levelData.levelType) {
//       const matchingOption = approvalLevelOptions.find(
//         (option: { label: string; value: string; position: number }) =>
//           option.label === levelData.levelType,
//       );

//       if (matchingOption) {
//         setInitialLevelTypeId(matchingOption.value);
//       }
//     }
//   }, [approvalLevelOptions, levelData.levelType]);

//   const handleUpdateLevels = (values: FormValues, resetForm: () => void) => {
//     const approvalGroups = values.approvalGroupIds.map((groupId, index) => ({
//       groupId: groupId,
//       level: values.levelNumbers[index] || 1,
//     }));

//     const updateApprovalLevelData = {
//       id: values.id,
//       approvalLevelType: values.approvalLevelType,
//       organizationId: values.organizationId,
//       approvalGroups: approvalGroups,
//     };

//     updateLevelMutation(updateApprovalLevelData, {
//       onSuccess: () => {
//         resetForm();
//       },
//     });
//   };

//   const initialLevelNumbers = levelData.groups.map((group) => group.level || 1);

//   return (
//     <Formik
//       initialValues={{
//         id: levelData.id,
//         approvalLevelType: initialLevelTypeId,
//         approvalGroupIds: levelData.groups.map((group) => group.id) || [],
//         levelNumbers: initialLevelNumbers,
//         organizationId: loggedInUser?.organizationId || "",
//       }}
//       enableReinitialize={true}
//       validationSchema={FormSchema}
//       onSubmit={(values, { resetForm }) =>
//         handleUpdateLevels(values, resetForm)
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
//                 ? "text-primary-700 h-5 w-5"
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
//             onChange={(selectedValues: string[]) => {
//               setFieldValue("approvalGroupIds", selectedValues);

//               const newLevelNumbers = selectedValues.map((groupId, index) => {
//                 const existingGroupIndex =
//                   values.approvalGroupIds.indexOf(groupId);
//                 return existingGroupIndex !== -1
//                   ? values.levelNumbers[existingGroupIndex]
//                   : index + 1;
//               });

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
//             prefixIconStyle={
//               touched.approvalGroupIds && errors.approvalGroupIds
//                 ? "text-primary-700 h-5 w-5"
//                 : "h-5 w-5"
//             }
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
//                 "Update Approval Level"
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

// export default UpdateApprovalLevel;
