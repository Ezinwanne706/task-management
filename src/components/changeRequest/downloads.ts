// src/components/changeRequest/downloads.ts
import { toast } from "react-hot-toast";
import Cookies from "js-cookie";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { fetchData } from "@/utils/fetchData";

type ChangeRequestItem = {
  id: string | number;
  projectName?: string | null;
  projectId?: string | number | null;
  requestedBy?: { name?: string | null } | null;
  changeStatus?: string | null;
  approvalStatus?: string | null;
  dateCreated?: string | null;
  typeOfChange?: string | null;
  presentSituation?: string | null;
  justification?: string | null;
  informationAsset?: string | null;
  newChangesRequired?: string | null;
  benefitsOfChange?: string | null;
  potentialRisk?: string | null;
  impact?: string | number | null;
  likelihoodOfRisk?: string | number | null;
  impactValue?: string | number | null;
  riskValue?: string | number | null;
  mitigationNotes?: string | null;
  changeCategory?: string | null;
  riskBenefitsNotes?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  status?: string | null;
  approvalLevel?: string | number | null;
  approvalLevelId?: string | number | null;
};

const FEEDBACK_EMPTY = "No request feedback submitted yet";

function formatApprovalLevelLabel(raw?: string | number | null): string {
  if (raw == null || raw === "") return "";
  return String(raw).trim();
}

function parseLevelFromApi(
  level: any,
  fallbackId: string,
): { label: string; groups: string[] } | null {
  if (!level || typeof level !== "object") return null;

  const typeRaw =
    level.approvalLevelType ??
    level.levelType ??
    level.name ??
    level.levelName ??
    level.type;

  const groupsRaw =
    level.approvalGroups ||
    level.groups ||
    level.assignedGroups ||
    level.approvalGroupList ||
    [];

  const groups = Array.isArray(groupsRaw)
    ? groupsRaw
        .map((g: any) => {
          if (typeof g === "string") return g;
          return g?.name || g?.groupName || g?.title || "";
        })
        .filter(Boolean)
    : [];

  const label = formatApprovalLevelLabel(typeRaw);
  return {
    label: label || fallbackId,
    groups,
  };
}

async function resolveApprovalLevelFromList(
  levelId: string,
  organizationId?: string,
): Promise<{ label: string; groups: string[] } | null> {
  const BASE_URL = (
    process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || ""
  ).replace(/\/+$/, "");
  if (!BASE_URL || !levelId) return null;

  const token = Cookies.get("accessToken");
  const orgId = organizationId || Cookies.get("organizationId") || "";

  try {
    const allItems: any[] = [];

    for (const page of [1, 2, 3, 4, 5]) {
      const query = new URLSearchParams();
      if (orgId) query.set("organizationId", orgId);
      query.set("currentPage", String(page));
      query.set("pageSize", "100");

      const listRes = await fetchData<any>(
        `${BASE_URL}/api/v1/approval-levels?${query.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
          skipCurrentDayFilter: true,
        },
      );

      const pageItems: any[] = Array.isArray(listRes?.data?.items)
        ? listRes.data.items
        : Array.isArray(listRes?.data?.approvalLevels)
          ? listRes.data.approvalLevels
          : Array.isArray(listRes?.data)
            ? listRes.data
            : [];

      allItems.push(...pageItems);

      const totalPages = listRes?.data?.totalPages;
      if (typeof totalPages === "number" && page >= totalPages) break;
      if (pageItems.length < 100) break;
    }

    const match = allItems.find((item) => String(item?.id) === String(levelId));
    if (match) return parseLevelFromApi(match, levelId);
  } catch {
    return null;
  }

  return null;
}

function escapeCSV(value: any): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function val(v: any, fallback = "—") {
  if (v === null || v === undefined || v === "") return fallback;
  return String(v);
}

function isFilled(v: unknown): boolean {
  return v != null && String(v).trim() !== "";
}

/** Normalize feedback / completion fields from API detail */
function extractFeedback(d: any) {
  const workAllocation =
    d?.workAllocationAndTrainingRequired ??
    d?.workAllocationTrainingRequired ??
    null;
  const controls = d?.controlsRequiredDuringExecution ?? null;
  const responsibility = d?.responsibility ?? null;
  const dateCompleted = d?.dateCompleted
    ? (() => {
        try {
          return new Date(d.dateCompleted).toLocaleDateString("en-GB");
        } catch {
          return String(d.dateCompleted);
        }
      })()
    : null;
  const challenges =
    d?.challengesAndLessonsLearnt ?? d?.challengesLessonsLearnt ?? null;
  const effectiveness = d?.effectivenessOfChange ?? null;

  const hasFeedback = [
    workAllocation,
    controls,
    responsibility,
    d?.dateCompleted,
    challenges,
    effectiveness,
  ].some(isFilled);

  return {
    hasFeedback,
    workAllocation,
    controls,
    responsibility,
    dateCompleted,
    challenges,
    effectiveness,
  };
}

async function loadDetail(id: string | number): Promise<any | null> {
  try {
    const res = await getChangeRequestById(String(id));
    if (res.success && res.data) return res.data;
  } catch {
    // ignore
  }
  return null;
}

export async function downloadChangeRequestCSV(
  row: ChangeRequestItem,
): Promise<void> {
  try {
    const detail = (await loadDetail(row.id)) || {};
    const feedback = extractFeedback(detail);

    const feedbackCell = (value: unknown) =>
      feedback.hasFeedback
        ? isFilled(value)
          ? String(value)
          : "—"
        : FEEDBACK_EMPTY;

    const headers = [
      "ID",
      "Project Name",
      "Project ID",
      "Requested By",
      "Change Status",
      "Approval Status",
      "Date Created",
      "Type of Change",
      "Present Situation",
      "Justification",
      "Information Asset",
      "New Changes Required",
      "Benefits of Change",
      "Potential Risk",
      "Impact",
      "Likelihood of Risk",
      "Impact Value",
      "Risk Value",
      "Mitigation Notes",
      "Change Category",
      "Risk Benefits Notes",
      "Created At",
      "Updated At",
      "Status",
      "Approval Level",
      "Approval Level Id",
      "Feedback Status",
      "Work Allocation & Training Required",
      "Controls Required During Execution",
      "Responsibility",
      "Date Completed",
      "Challenges & Lessons Learnt",
      "Effectiveness of Change",
    ];

    const rowData = [
      row.id,
      detail.projectName || row.projectName,
      detail.projectId || row.projectId || "",
      detail.createdByName || row.requestedBy?.name || "",
      row.changeStatus,
      detail.approvalStatus || row.approvalStatus,
      row.dateCreated,
      detail.typeOfChange || row.typeOfChange || "",
      detail.descOfPresent || row.presentSituation || "",
      detail.justificationOfChange || row.justification || "",
      detail.assetToChange || row.informationAsset || "",
      detail.newChangesRequired || row.newChangesRequired || "",
      detail.benefitsOfChange || row.benefitsOfChange || "",
      detail.potentialRisk || row.potentialRisk || "",
      detail.impact || row.impact || "",
      detail.likelihoodOfRisk || row.likelihoodOfRisk || "",
      detail.impactValue || row.impactValue || "",
      detail.riskValue || row.riskValue || "",
      detail.mitigation || row.mitigationNotes || "",
      row.changeCategory || "",
      row.riskBenefitsNotes || "",
      detail.createdAt || row.createdAt || "",
      detail.updatedAt || row.updatedAt || "",
      detail.status || row.status || "",
      (row as any).approvalLevelType ||
        detail.approvalLevelType ||
        row.approvalLevel ||
        row.approvalLevelId ||
        "",
      detail.approvalLevelId || row.approvalLevelId || row.approvalLevel || "",
      feedback.hasFeedback ? "Submitted" : FEEDBACK_EMPTY,
      feedbackCell(feedback.workAllocation),
      feedbackCell(feedback.controls),
      feedbackCell(feedback.responsibility),
      feedbackCell(feedback.dateCompleted),
      feedbackCell(feedback.challenges),
      feedbackCell(feedback.effectiveness),
    ];

    const csvContent = [
      headers.map(escapeCSV).join(","),
      rowData.map(escapeCSV).join(","),
    ].join("\n");

    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `change-request-${row.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Downloaded ${row.id} as CSV`);
  } catch {
    toast.error("Failed to download CSV");
  }
}

export async function downloadChangeRequestPDF(
  row: ChangeRequestItem,
): Promise<void> {
  try {
    const detail = (await loadDetail(row.id)) || {};
    const d = detail;
    const risks: any[] = Array.isArray(d.risks) ? d.risks : [];
    const feedback = extractFeedback(d);

    const levelId = String(
      d.approvalLevelId ||
        (typeof d.approvalLevel === "string" ||
        typeof d.approvalLevel === "number"
          ? d.approvalLevel
          : d.approvalLevel?.id) ||
        row.approvalLevelId ||
        row.approvalLevel ||
        "",
    );

    let groups: string[] = [];
    const nestedGroups =
      d.approvalGroups || d.approvalLevel?.approvalGroups || d.groups || [];
    if (Array.isArray(nestedGroups) && nestedGroups.length > 0) {
      groups = nestedGroups
        .map((g: any) =>
          typeof g === "string" ? g : g?.name || g?.groupName || g?.id || "",
        )
        .filter(Boolean);
    }

    let approvalLevelLabel = levelId || "—";

    if (
      d.approvalLevel &&
      typeof d.approvalLevel === "object" &&
      (d.approvalLevel.approvalLevelType || d.approvalLevel.levelType)
    ) {
      const parsed = parseLevelFromApi(d.approvalLevel, levelId);
      if (parsed) {
        approvalLevelLabel = parsed.label;
        if (parsed.groups.length > 0) groups = parsed.groups;
      }
    } else if (levelId && levelId !== "—") {
      const resolved = await resolveApprovalLevelFromList(
        levelId,
        d.organizationId || Cookies.get("organizationId") || undefined,
      );
      if (resolved) {
        approvalLevelLabel = resolved.label;
        if (resolved.groups.length > 0) groups = resolved.groups;
      }
    }

    const groupsHtml = groups.length > 0 ? groups.join(", ") : "—";

    const riskRowsHtml =
      risks.length > 0
        ? risks
            .map(
              (r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${val(r.potentialRisk || r.description || r.benefitOfChange || d.potentialRisk)}</td>
            <td>${val(r.likelihoodOfRisk || d.likelihoodOfRisk)}</td>
            <td>${val(r.impact || d.impact)}</td>
            <td>${val(r.riskValue || r.category || d.riskValue)}</td>
            <td>${val(r.category || d.riskValue)}</td>
          </tr>`,
            )
            .join("")
        : `
          <tr>
            <td>1</td>
            <td>${val(d.potentialRisk || row.potentialRisk)}</td>
            <td>${val(d.likelihoodOfRisk || row.likelihoodOfRisk)}</td>
            <td>${val(d.impact || row.impact)}</td>
            <td>${val(d.riskValue || row.riskValue)}</td>
            <td>${val(d.riskValue || row.changeCategory)}</td>
          </tr>`;

    const feedbackSection = feedback.hasFeedback
      ? `
        <div class="section">
          <div class="section-title">Request Feedback / Completion</div>
          <div class="grid">
            <div class="field full-width"><label>Work Allocation &amp; Training Required</label><p>${val(feedback.workAllocation)}</p></div>
            <div class="field full-width"><label>Controls Required During Execution</label><p>${val(feedback.controls)}</p></div>
            <div class="field full-width"><label>Responsibility</label><p>${val(feedback.responsibility)}</p></div>
            <div class="field"><label>Date Completed</label><p>${val(feedback.dateCompleted)}</p></div>
            <div class="field full-width"><label>Challenges &amp; Lessons Learnt</label><p>${val(feedback.challenges)}</p></div>
            <div class="field full-width"><label>Effectiveness of Change</label><p>${val(feedback.effectiveness)}</p></div>
          </div>
        </div>`
      : `
        <div class="section">
          <div class="section-title">Request Feedback / Completion</div>
          <p class="muted">${FEEDBACK_EMPTY}. Use <strong>Add Request Feedback</strong> on this change request to complete these details.</p>
        </div>`;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      toast.error("Please allow pop-ups to download PDF");
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Change Request - ${row.id}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1f2937; line-height: 1.5; }
          .header { border-bottom: 3px solid #111827; padding-bottom: 16px; margin-bottom: 28px; }
          .header h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
          .header p { font-size: 13px; color: #6b7280; }
          .section { margin-bottom: 22px; }
          .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; }
          .field label { display: block; font-size: 11px; font-weight: 600; color: #9ca3af; margin-bottom: 2px; }
          .field p { font-size: 13px; font-weight: 500; color: #111827; white-space: pre-wrap; }
          .full-width { grid-column: 1 / -1; }
          .muted { font-size: 13px; color: #6b7280; font-style: italic; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
          th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
          th { background: #4b5563; color: #fff; font-size: 11px; text-transform: uppercase; }
          .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Change Request</h1>
          <p>${row.id} • Generated on ${new Date().toLocaleString()}</p>
        </div>
        <div class="section">
          <div class="section-title">Basic Information</div>
          <div class="grid">
            <div class="field"><label>Project Name</label><p>${val(d.projectName || row.projectName)}</p></div>
            <div class="field"><label>Requested By</label><p>${val(d.createdByName || row.requestedBy?.name)}</p></div>
            <div class="field"><label>Date Created</label><p>${val(row.dateCreated || (d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-GB") : null))}</p></div>
            <div class="field"><label>Approval Status</label><p>${val(d.approvalStatus || row.approvalStatus)}</p></div>
            <div class="field"><label>Type of Change</label><p>${val(d.typeOfChange || row.typeOfChange)}</p></div>
            <div class="field"><label>Approval Level</label><p>${val(approvalLevelLabel)}</p></div>
            <div class="field full-width"><label>Approval Groups</label><p>${val(groupsHtml)}</p></div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">Change Details</div>
          <div class="grid">
            <div class="field full-width"><label>Present Situation</label><p>${val(d.descOfPresent || row.presentSituation)}</p></div>
            <div class="field full-width"><label>Justification</label><p>${val(d.justificationOfChange || row.justification)}</p></div>
            <div class="field full-width"><label>Information Asset</label><p>${val(d.assetToChange || row.informationAsset)}</p></div>
            <div class="field full-width"><label>New Changes Required</label><p>${val(d.newChangesRequired || row.newChangesRequired)}</p></div>
            <div class="field full-width"><label>Benefits of Change</label><p>${val(d.benefitsOfChange || row.benefitsOfChange)}</p></div>
            <div class="field full-width"><label>Mitigation</label><p>${val(d.mitigation || row.mitigationNotes)}</p></div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">Risk Assessment</div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Potential Risk</th>
                <th>Likelihood</th>
                <th>Impact</th>
                <th>Risk Value</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              ${riskRowsHtml}
            </tbody>
          </table>
        </div>
        ${feedbackSection}
        <div class="footer">ProTrack • Change Request Document • ${row.id}</div>
        <script>
          window.onload = function() { setTimeout(function() { window.print(); }, 400); };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    toast.success(`Opening PDF preview for ${row.id}`);
  } catch {
    toast.error("Failed to generate PDF");
  }
}
