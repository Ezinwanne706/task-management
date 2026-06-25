"use client";

import React, { useMemo, useState, useEffect } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";

const FormSchema = Yup.object().shape({
  approvalGroupIds: Yup.array().min(1, "At least one group is required"),
  approvalLevelType: Yup.string().required("Approval level is required"),
  levelNumbers: Yup.array().of(
    Yup.number()
      .required("Level number is required")
      .min(1, "Level must be at least 1"),
  ),
});

// Stripped shapes to represent data structures without relying on internal file types
interface ApprovalGroupItem {
  id: string;
  name?: string;
  level: number;
}

interface ApprovalLevelBlueprint {
  id: string;
  levelType: string;
  groups: ApprovalGroupItem[];
}

interface UpdateApprovalProps {
  levelData: ApprovalLevelBlueprint;
  onSuccessClose?: () => void;
}

interface FormValues {
  id: string;
  approvalLevelType: string;
  organizationId: string;
  approvalGroupIds: string[];
  levelNumbers: number[];
}

// --- Static Stand-in Client Data Blueprints ---
const DUMMY_LEVEL_TYPES = [
  { id: "type-1", name: "Sequential Review" },
  { id: "type-2", name: "Parallel Review" },
  { id: "type-3", name: "Management Escalation" },
];

const DUMMY_GROUPS = [
  { id: "group-1", name: "Finance & Accounting Group" },
  { id: "group-2", name: "DevOps Infrastructure Team" },
  { id: "group-3", name: "Legal & Compliance Board" },
  { id: "group-4", name: "HR Operations Unit" },
];

export default function UpdateApprovalLevel({ levelData, onSuccessClose }: UpdateApprovalProps) {
  const [isPending, setIsPending] = useState(false);
  const [initialLevelTypeId, setInitialLevelTypeId] = useState<string>("");

  const approvalLevelOptions = useMemo(() => DUMMY_LEVEL_TYPES, []);
  const approvalGroupOptions = useMemo(() => DUMMY_GROUPS, []);

  // Syncing string labels into mapped select IDs matching Formik expectations
  useEffect(() => {
    if (approvalLevelOptions.length > 0 && levelData.levelType) {
      const matchingOption = approvalLevelOptions.find(
        (option) => option.name === levelData.levelType
      );
      if (matchingOption) {
        setInitialLevelTypeId(matchingOption.id);
      }
    }
  }, [approvalLevelOptions, levelData.levelType]);

  const handleUpdateLevels = (values: FormValues, resetForm: () => void) => {
    setIsPending(true);

    const approvalGroups = values.approvalGroupIds.map((groupId, index) => ({
      groupId: groupId,
      level: values.levelNumbers[index] || 1,
    }));

    const updateApprovalLevelData = {
      id: values.id,
      approvalLevelType: values.approvalLevelType,
      organizationId: values.organizationId,
      approvalGroups: approvalGroups,
    };

    setTimeout(() => {
      console.log("Mocked Form Update Payload:", updateApprovalLevelData);
      setIsPending(false);
      resetForm();
      if (onSuccessClose) onSuccessClose();
      alert("Approval level configuration updated successfully!");
    }, 800);
  };

  const initialLevelNumbers = useMemo(() => {
    return levelData.groups.map((group) => group.level || 1);
  }, [levelData.groups]);

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">Update Approval Level</h2>
        <p className="text-xs text-gray-500 mt-0.5">Modify priority rules and workflow paths for your queues.</p>
      </div>

      <Formik<FormValues>
        initialValues={{
          id: levelData.id,
          approvalLevelType: initialLevelTypeId,
          approvalGroupIds: levelData.groups.map((group) => group.id) || [],
          levelNumbers: initialLevelNumbers,
          organizationId: "dummy-org-id-123",
        }}
        enableReinitialize={true}
        validationSchema={FormSchema}
        onSubmit={(values, { resetForm }) => handleUpdateLevels(values, resetForm)}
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
            {/* 1. Level Type Option Input Dropdown */}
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
                className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-50 ${
                  touched.approvalLevelType && errors.approvalLevelType
                    ? "border-red-500"
                    : "border-gray-200 focus:border-blue-500"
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

            {/* 2. Group Assignee Multi-Selector Element */}
            <div className="space-y-1.5">
              <label htmlFor="approvalGroupIds" className="text-xs font-bold text-gray-700 block">
                Modify Active Groups <span className="text-gray-400 font-normal">(Hold Ctrl/Cmd)</span>
              </label>
              <select
                id="approvalGroupIds"
                name="approvalGroupIds"
                multiple
                value={values.approvalGroupIds}
                onBlur={handleBlur}
                onChange={(e) => {
                  const options = e.target.options;
                  const selectedValues: string[] = [];
                  for (let i = 0; i < options.length; i++) {
                    if (options[i].selected) {
                      selectedValues.push(options[i].value);
                    }
                  }
                  setFieldValue("approvalGroupIds", selectedValues);

                  const newLevelNumbers = selectedValues.map((groupId, index) => {
                    const existingGroupIndex = values.approvalGroupIds.indexOf(groupId);
                    return existingGroupIndex !== -1
                      ? values.levelNumbers[existingGroupIndex]
                      : index + 1;
                  });

                  setFieldValue("levelNumbers", newLevelNumbers);
                }}
                className={`w-full p-3 text-sm bg-gray-50 border rounded-xl outline-none min-h-[100px] transition-all focus:bg-white focus:ring-2 focus:ring-blue-50 ${
                  touched.approvalGroupIds && errors.approvalGroupIds
                    ? "border-red-500"
                    : "border-gray-200 focus:border-blue-500"
                }`}
              >
                {approvalGroupOptions.map((group) => (
                  <option key={group.id} value={group.id} className="py-1 px-2 rounded-md">
                    {group.name}
                  </option>
                ))}
              </select>
              {touched.approvalGroupIds && errors.approvalGroupIds && (
                <p className="text-xs font-semibold text-red-500 mt-1">
                  {typeof errors.approvalGroupIds === "string" ? errors.approvalGroupIds : ""}
                </p>
              )}
            </div>

            {/* 3. Mapped Interactive Priority Rows */}
            {values.approvalGroupIds.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">
                  Level Assignation Priority
                </span>

                {values.approvalGroupIds.map((groupId, index) => {
                  const matchedGroupLabel = approvalGroupOptions.find((g) => g.id === groupId)?.name || "Selected Group";
                  return (
                    <div key={groupId} className="flex gap-3 items-end bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                      
                      {/* Name Output */}
                      <div className="flex-1 space-y-1">
                        <label className="text-[11px] font-bold text-gray-500">Group</label>
                        <input
                          type="text"
                          disabled
                          value={matchedGroupLabel}
                          className="w-full p-2.5 bg-gray-100 border border-gray-200 text-gray-500 rounded-lg text-xs font-medium cursor-not-allowed"
                        />
                      </div>

                      {/* Weight Matrix Input */}
                      <div className="w-28 space-y-1">
                        <label htmlFor={`level-${index}`} className="text-[11px] font-bold text-gray-700">Approval Level</label>
                        <input
                          id={`level-${index}`}
                          type="number"
                          min="1"
                          step="1"
                          value={values.levelNumbers[index] || ""}
                          onChange={(e) => {
                            const newLevelNumbers = [...values.levelNumbers];
                            newLevelNumbers[index] = parseInt(e.target.value) || 0;
                            setFieldValue("levelNumbers", newLevelNumbers);
                          }}
                          className={`w-full p-2.5 bg-white border rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-blue-50 ${
                            touched.levelNumbers && Array.isArray(errors.levelNumbers) && errors.levelNumbers[index]
                              ? "border-red-500"
                              : "border-gray-200 focus:border-blue-500"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 4. Submission Operations Trigger */}
            <button
              type="submit"
              disabled={!isValid || !dirty || isPending}
              className="w-full mt-4 py-3 px-4 bg-red-600 text-white font-bold text-sm rounded-xl shadow-sm hover:bg-red-700 active:scale-[0.99] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Updating Level Config...
                </>
              ) : (
                "Update Approval Level"
              )}
            </button>
          </Form>
        )}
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
