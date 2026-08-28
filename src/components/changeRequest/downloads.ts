// src/components/changeRequest/downloads.ts

import { toast } from "react-hot-toast";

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

export function downloadChangeRequestPDF(row: ChangeRequestItem): void {
  try {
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
            <div class="field"><label>Project Name</label><p>${row.projectName || "—"}</p></div>
            <div class="field"><label>Requested By</label><p>${row.requestedBy?.name || "—"}</p></div>
            <div class="field"><label>Date Created</label><p>${row.dateCreated || "—"}</p></div>
            <div class="field"><label>Change Status</label><p>${row.changeStatus || "—"}</p></div>
            <div class="field"><label>Approval Status</label><p>${row.approvalStatus || "—"}</p></div>
            <div class="field"><label>Type of Change</label><p>${row.typeOfChange || "—"}</p></div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">Change Details</div>
          <div class="grid">
            <div class="field full-width"><label>Present Situation</label><p>${row.presentSituation || "—"}</p></div>
            <div class="field full-width"><label>Justification</label><p>${row.justification || "—"}</p></div>
            <div class="field full-width"><label>Information Asset</label><p>${row.informationAsset || "—"}</p></div>
            <div class="field full-width"><label>New Changes Required</label><p>${row.newChangesRequired || "—"}</p></div>
            <div class="field full-width"><label>Benefits of Change</label><p>${row.benefitsOfChange || "—"}</p></div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">Risk Assessment</div>
          <div class="grid">
            <div class="field"><label>Potential Risk</label><p>${row.potentialRisk || "—"}</p></div>
            <div class="field"><label>Impact</label><p>${row.impact || "—"}</p></div>
            <div class="field"><label>Likelihood of Risk</label><p>${row.likelihoodOfRisk || "—"}</p></div>
            <div class="field"><label>Impact Value</label><p>${row.impactValue || "—"}</p></div>
            <div class="field"><label>Risk Value</label><p>${row.riskValue || "—"}</p></div>
            <div class="field"><label>Change Category</label><p>${row.changeCategory || "—"}</p></div>
            <div class="field full-width"><label>Mitigation Notes</label><p>${row.mitigationNotes || "—"}</p></div>
            <div class="field full-width"><label>Risk Benefits Notes</label><p>${row.riskBenefitsNotes || "—"}</p></div>
          </div>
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
