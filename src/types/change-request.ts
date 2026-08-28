// src/types/change-request.ts

export interface RequestedBy {
  name: string;
  avatar: string;
  isCurrentUser: boolean;
}

export interface ChangeRequestItem {
  id: string;
  projectName: string;
  projectId?: string;
  requestedBy: RequestedBy;
  changeStatus: "High" | "Mid" | "Low";
  approvalStatus: "Pending" | "Approved" | "Declined";
  dateCreated: string;
  typeOfChange?: string;
  presentSituation?: string;
  justification?: string;
  informationAsset?: string;
  newChangesRequired?: string;
  benefitsOfChange?: string;
  potentialRisk?: string;
  impact?: string;
  likelihoodOfRisk?: string;
  impactValue?: string;
  riskValue?: string;
  mitigationNotes?: string;
  changeCategory?: string;
  riskBenefitsNotes?: string;
  selectedLevelIds?: string[];
  createdAt?: string;
  updatedAt?: string;
  status?: string;
  approvalLevel?: string;
}

export interface FilterState {
  projectId?: string;
  approvalStatus?: string;
  likelihoodOfRisk?: string;
  riskValue?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
}