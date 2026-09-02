// src/components/changeRequest/downloads.ts
import { toast } from "react-hot-toast";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";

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
};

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

export function downloadChangeRequestCSV(row: ChangeRequestItem): void {
  try {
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
    ];

    const rowData = [
      row.id,
      row.projectName,
      row.projectId || "",
      row.requestedBy?.name || "",
      row.changeStatus,
      row.approvalStatus,
      row.dateCreated,
      row.typeOfChange || "",
      row.presentSituation || "",
      row.justification || "",
      row.informationAsset || "",
      row.newChangesRequired || "",
      row.benefitsOfChange || "",
      row.potentialRisk || "",
      row.impact || "",
      row.likelihoodOfRisk || "",
      row.impactValue || "",
      row.riskValue || "",
      row.mitigationNotes || "",
      row.changeCategory || "",
      row.riskBenefitsNotes || "",
      row.createdAt || "",
      row.updatedAt || "",
      row.status || "",
      row.approvalLevel || "",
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

/** Prefer full API detail so PDF includes all risks + approval */
export async function downloadChangeRequestPDF(
  row: ChangeRequestItem,
): Promise<void> {
  try {
    let detail: any = null;
    try {
      const res = await getChangeRequestById(String(row.id));
      if (res.success && res.data) detail = res.data;
    } catch {
      // fall back to table row
    }

    const d = detail || {};
    const risks: any[] = Array.isArray(d.risks) ? d.risks : [];
    const approvalLevelId =
      d.approvalLevelId || d.approvalLevel || row.approvalLevel || "—";
    const groups: any[] =
      d.approvalGroups || d.approvalLevel?.approvalGroups || d.groups || [];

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

    const groupsHtml =
      groups.length > 0
        ? groups.map((g) => val(g.name || g.groupName || g.id)).join(", ")
        : "—";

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
          .field p { font-size: 13px; font-weight: 500; color: #111827; }
          .full-width { grid-column: 1 / -1; }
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
            <div class="field"><label>Approval Level</label><p>${val(approvalLevelId)}</p></div>
            <div class="field full-width"><label>Approval Groups</label><p>${groupsHtml}</p></div>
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
