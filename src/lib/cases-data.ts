export type Urgency = "critical" | "high" | "medium" | "low";

export interface FamilyCase {
  id: string;
  family: string;
  head: string;
  location: string;
  members: number;
  priority: number;
  urgency: Urgency;
  crisis: string | null;
  summary: string;
  income: string;
  lat: number;
  lng: number;
  missingDocs: string[];
  schemes: { name: string; match: number; benefit: string; reason: string }[];
  actionPlan: { step: string; owner: string; eta: string }[];
  timeline: { date: string; event: string }[];
}

export const CASES: FamilyCase[] = [
  {
    id: "SHA-1042",
    family: "Kumari household",
    head: "Sunita Kumari",
    location: "Ward 14, Patna",
    members: 5,
    priority: 96,
    urgency: "critical",
    crisis: "Eviction notice served — 6 days remaining",
    summary:
      "Widowed mother of four. Landlord filed eviction after 3 months of unpaid rent following husband's death. No ration card linked to new address.",
    income: "₹4,200 / month",
    lat: 25.61, lng: 85.14,
    missingDocs: ["Death certificate (spouse)", "Updated ration card", "Bank passbook for youngest child"],
    schemes: [
      { name: "PM Awas Yojana (Urban)", match: 94, benefit: "₹2.5L housing subsidy", reason: "BPL + widow head of household" },
      { name: "Widow Pension (Bihar)", match: 98, benefit: "₹400/month", reason: "Verified widow, age 34, income below threshold" },
      { name: "PMJAY Ayushman Bharat", match: 90, benefit: "₹5L health cover", reason: "SECC-listed household" },
    ],
    actionPlan: [
      { step: "File eviction stay application at legal aid clinic", owner: "Caseworker", eta: "Today" },
      { step: "Collect death certificate from municipal office", owner: "Family", eta: "2 days" },
      { step: "Submit widow pension form with attested docs", owner: "Caseworker", eta: "3 days" },
      { step: "Enroll in PMAY-U through ward officer", owner: "Joint", eta: "1 week" },
    ],
    timeline: [
      { date: "Jun 28", event: "Case intake at Patna field office" },
      { date: "Jun 30", event: "Eviction notice received" },
      { date: "Jul 01", event: "AI priority upgraded to critical" },
    ],
  },
  {
    id: "SHA-1039",
    family: "Devi household",
    head: "Rekha Devi",
    location: "Musahar Toli, Gaya",
    members: 7,
    priority: 91,
    urgency: "critical",
    crisis: "Child malnutrition — Grade III flagged at Anganwadi",
    summary: "Daily-wage family, youngest child (2) diagnosed SAM. No Aadhaar for 3 minors.",
    income: "₹3,800 / month",
    lat: 24.79, lng: 84.99,
    missingDocs: ["Aadhaar (3 children)", "MCP card update", "Caste certificate"],
    schemes: [
      { name: "POSHAN Abhiyaan (SAM)", match: 97, benefit: "Therapeutic feeding + monitoring", reason: "SAM diagnosis on record" },
      { name: "PMMVY", match: 88, benefit: "₹5,000 maternity benefit", reason: "Eligible pregnancy in household" },
    ],
    actionPlan: [
      { step: "Admit child to NRC center", owner: "Caseworker", eta: "Today" },
      { step: "Initiate Aadhaar enrollment camp visit", owner: "Family", eta: "4 days" },
    ],
    timeline: [
      { date: "Jun 20", event: "Anganwadi flagged SAM" },
      { date: "Jun 27", event: "Home visit completed" },
    ],
  },
  {
    id: "SHA-1051",
    family: "Ansari household",
    head: "Mohammad Ansari",
    location: "Sector 9, Ranchi",
    members: 4,
    priority: 78,
    urgency: "high",
    crisis: "Loss of livelihood — factory shutdown",
    summary: "Skilled loom operator laid off. Two school-going children at risk of dropout.",
    income: "₹0 (recent)",
    lat: 23.34, lng: 85.31,
    missingDocs: ["e-Shram card", "School transfer certificate"],
    schemes: [
      { name: "PMKVY re-skilling", match: 85, benefit: "Free skilling + stipend", reason: "Age + prior skill match" },
      { name: "Mid-day Meal continuation", match: 92, benefit: "Nutrition safety for children", reason: "Government school enrolled" },
    ],
    actionPlan: [
      { step: "Register on e-Shram portal", owner: "Family", eta: "2 days" },
      { step: "Enroll in nearest PMKVY center", owner: "Caseworker", eta: "1 week" },
    ],
    timeline: [{ date: "Jun 25", event: "Layoff reported by community volunteer" }],
  },
  {
    id: "SHA-1027",
    family: "Yadav household",
    head: "Ramesh Yadav",
    location: "Village Barhi, Nalanda",
    members: 6,
    priority: 64,
    urgency: "medium",
    crisis: null,
    summary: "Marginal farmer, crop loss in last kharif season. Seeking KCC and PM-KISAN linkage.",
    income: "₹6,500 / month",
    lat: 25.13, lng: 85.44,
    missingDocs: ["Land record (khatian)"],
    schemes: [
      { name: "PM-KISAN", match: 90, benefit: "₹6,000/year", reason: "Small farmer verified" },
      { name: "PMFBY crop insurance", match: 82, benefit: "Premium subsidy", reason: "Kharif rice cultivation" },
    ],
    actionPlan: [
      { step: "Verify land record at CO office", owner: "Family", eta: "1 week" },
    ],
    timeline: [{ date: "Jun 15", event: "Field survey completed" }],
  },
  {
    id: "SHA-1018",
    family: "Toppo household",
    head: "Mary Toppo",
    location: "Khunti District",
    members: 4,
    priority: 52,
    urgency: "low",
    crisis: null,
    summary: "Tribal household, stable income from MGNREGA. Follow-up on scholarship for eldest daughter.",
    income: "₹8,100 / month",
    lat: 23.07, lng: 85.28,
    missingDocs: [],
    schemes: [
      { name: "Post-Matric ST Scholarship", match: 95, benefit: "Full tuition + maintenance", reason: "ST + Class 11 admission" },
    ],
    actionPlan: [{ step: "Submit scholarship portal application", owner: "Family", eta: "2 weeks" }],
    timeline: [{ date: "Jun 10", event: "Annual review closed" }],
  },
];

export const CRISIS_ALERTS = [
  { id: "a1", caseId: "SHA-1042", text: "Eviction hearing in 6 days", severity: "critical" as const, time: "2h ago" },
  { id: "a2", caseId: "SHA-1039", text: "SAM child — NRC admission pending", severity: "critical" as const, time: "5h ago" },
  { id: "a3", caseId: "SHA-1051", text: "School dropout risk flagged", severity: "high" as const, time: "1d ago" },
  { id: "a4", caseId: "SHA-1027", text: "PM-KISAN installment window closing", severity: "medium" as const, time: "2d ago" },
];

export function getCase(id: string) {
  return CASES.find((c) => c.id === id);
}
