import type { FamilyCase } from "@/lib/cases-data";

export type RankedFamilyCase = FamilyCase & {
  computed_priority: number;
  computed_urgency: FamilyCase["urgency"];
  ai_reason: string;
  risk_factors: string[];
  recommended_next_action: string;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function fetchRankedCases(): Promise<RankedFamilyCase[]> {
  const res = await fetch(`${API_BASE}/cases`);
  if (!res.ok) throw new Error("Failed to load ranked cases");
  return res.json();
}

export async function fetchActionPlan(caseId: string) {
  const res = await fetch(`${API_BASE}/cases/${caseId}/action-plan`);
  if (!res.ok) throw new Error("Failed to generate action plan");
  return res.json();
}
