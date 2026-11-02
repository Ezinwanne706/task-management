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
      .min(1, "Level must be at least 1"),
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

  if (VALID_LEVEL_VALUES.includes(strVal as ApprovalLevelType)) {
    return strVal as ApprovalLevelType;
  }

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

export default function UpdateApprovalLevel({
  levelData,
  onSuccessClose,
}: UpdateApprovalProps) {
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId || "";

  const [apiError, setApiError] = useState<string | null>(null);
  const [apiSuccess, setApiSuccess] = useState<string | null>(null);

  const initialGroups = levelData.approvalGroups || levelData.groups || [];
  const initialGroupIds = initialGroups.map((g) => g.groupId || g.id || "");
  const initialLevelNumbers = initialGroups.map((g) => g.level || 1);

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
      return raw
        .filter((g: any) => !g.isDeleted)
        .map((g: any) => ({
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
      level: values.levelNumbers[index + 1] || 1,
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
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold tracking-tight text-[var(--pt-text)]">
          Update Approval Level
        </h2>
        <p className="mt-0.5 text-xs text-[var(--pt-muted)]">
          Modify priority rules and workflow paths for your queues.
        </p>
      </div>

      {apiError && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 p-3 text-xs font-medium text-red-600 duration-200 animate-in fade-in dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {apiSuccess && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs font-medium text-emerald-700 duration-200 animate-in fade-in dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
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
        {({ values, errors, touched, setFieldValue, handleBlur }) => {
          const handleAddGroup = (groupId: string) => {
            if (!groupId || values.approvalGroupIds.includes(groupId)) return;

            const updatedIds = [...values.approvalGroupIds, groupId];
            const updatedLevels = [...values.levelNumbers, updatedIds.length];

            setFieldValue("approvalGroupIds", updatedIds, true);
            setFieldValue("levelNumbers", updatedLevels, true);
          };

          const handleRemoveGroup = (indexToRemove: number) => {
            const updatedIds = values.approvalGroupIds.filter(
              (_, idx) => idx !== indexToRemove,
            );
            const updatedLevels = values.levelNumbers.filter(
              (_, idx) => idx !== indexToRemove,
            );

            setFieldValue("approvalGroupIds", updatedIds, true);
            setFieldValue("levelNumbers", updatedLevels, true);
          };

          const availableGroups = groupOptions.filter(
            (group) => !values.approvalGroupIds.includes(group.id),
          );

          const isFormReady =
            Boolean(values.approvalLevelType) &&
            values.approvalGroupIds.length > 0 &&
            Boolean(organizationId);

          return (
            <Form className="space-y-5">
              {/* Level Type Selector */}
              <div className="space-y-1.5">
                <label
                  htmlFor="approvalLevelType"
                  className="block text-xs font-bold text-[var(--pt-text)]"
                >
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
                  className={`w-full rounded-xl border p-3 text-sm text-[var(--pt-text)] outline-none transition-all focus:bg-[var(--pt-surface)] focus:ring-2 focus:ring-[var(--pt-accent-soft)] ${
                    touched.approvalLevelType && errors.approvalLevelType
                      ? "border-red-500 focus:border-red-500"
                      : "border-[var(--pt-border)] bg-[var(--pt-surface-hover)] focus:border-[var(--pt-accent)]"
                  }`}
                >
                  <option value="" disabled>
                    Select a level type
                  </option>
                  {LEVEL_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {touched.approvalLevelType && errors.approvalLevelType && (
                  <p className="mt-1 text-xs font-semibold text-red-500">
                    {errors.approvalLevelType}
                  </p>
                )}
              </div>

              {/* Tag-style Active Groups Picker */}
              <div className="space-y-1.5">
                <label
                  htmlFor="groupAdderSelect"
                  className="block text-xs font-bold text-[var(--pt-text)]"
                >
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
                  className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3 text-sm text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)] focus:bg-[var(--pt-surface)] focus:ring-2 focus:ring-[var(--pt-accent-soft)] disabled:cursor-not-allowed disabled:bg-[var(--pt-surface-hover)]"
                >
                  <option value="" disabled>
                    {isGroupsLoading
                      ? "Loading approval groups..."
                      : "Choose a group to add..."}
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
                        initialGroups.find(
                          (g) => (g.groupId || g.id) === groupId,
                        )?.name ||
                        "Group";

                      return (
                        <span
                          key={groupId}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pt-btn-primary)] py-1 pr-1.5 pl-2.5 text-xs font-bold text-[var(--pt-btn-primary-text)] transition-all"
                        >
                          {labelName}
                          <button
                            type="button"
                            onClick={() => handleRemoveGroup(idx)}
                            className="rounded-md p-0.5 text-[var(--pt-btn-primary-text)] opacity-80 transition-colors hover:bg-white/20 hover:opacity-100"
                          >
                            <X size={12} strokeWidth={2.5} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {touched.approvalGroupIds && errors.approvalGroupIds && (
                  <p className="mt-1 text-xs font-semibold text-red-500">
                    {typeof errors.approvalGroupIds === "string"
                      ? errors.approvalGroupIds
                      : ""}
                  </p>
                )}
              </div>

              {/* Level Assignation Priority Matrix */}
              {values.approvalGroupIds.length > 0 && (
                <div className="space-y-3 border-t border-[var(--pt-border)] pt-2">
                  <span className="block text-xs font-bold tracking-wider text-[var(--pt-muted)] uppercase">
                    Level Assignation Priority
                  </span>

                  {values.approvalGroupIds.map((groupId, index) => {
                    const matchedGroupLabel =
                      groupOptions.find((g) => g.id === groupId)?.name ||
                      initialGroups.find((g) => (g.groupId || g.id) === groupId)
                        ?.name ||
                      "Selected Group";

                    return (
                      <div
                        key={groupId}
                        className="flex items-end gap-3 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3 duration-150 animate-in fade-in zoom-in-95"
                      >
                        <div className="flex-1 space-y-1">
                          <label className="text-[11px] font-bold text-[var(--pt-muted)]">
                            Group Name
                          </label>
                          <input
                            type="text"
                            disabled
                            value={matchedGroupLabel}
                            className="w-full cursor-not-allowed rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-2.5 text-xs font-medium text-[var(--pt-muted)]"
                          />
                        </div>

                        <div className="w-28 space-y-1">
                          <label
                            htmlFor={`level-${index}`}
                            className="text-[11px] font-bold text-[var(--pt-text)]"
                          >
                            Level
                          </label>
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
                              setFieldValue(
                                "levelNumbers",
                                newLevelNumbers,
                                true,
                              );
                            }}
                            className={`w-full rounded-lg border bg-[var(--pt-surface)] p-2.5 text-xs font-bold text-[var(--pt-text)] outline-none [appearance:textfield] focus:ring-2 focus:ring-[var(--pt-accent-soft)] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
                              touched.levelNumbers &&
                              Array.isArray(errors.levelNumbers) &&
                              errors.levelNumbers[index]
                                ? "border-red-500"
                                : "border-[var(--pt-border)] focus:border-[var(--pt-accent)]"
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
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-4 py-3 text-sm font-bold text-[var(--pt-btn-primary-text)] shadow-sm transition-all hover:bg-[var(--pt-btn-primary-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[var(--pt-surface-hover)] disabled:text-[var(--pt-muted)] disabled:active:scale-100"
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
