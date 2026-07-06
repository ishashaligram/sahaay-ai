import { Link } from "@tanstack/react-router";
import { AlertTriangle, ChevronRight, MapPin, Users } from "lucide-react";
import type { FamilyCase, Urgency } from "@/lib/cases-data";

const urgencyStyles: Record<Urgency, string> = {
  critical: "bg-critical/10 text-critical border-critical/20",
  high: "bg-high/15 text-high-foreground border-high/30",
  medium: "bg-medium/20 text-medium-foreground border-medium/30",
  low: "bg-low/15 text-low-foreground border-low/30",
};

const urgencyDot: Record<Urgency, string> = {
  critical: "bg-critical",
  high: "bg-high",
  medium: "bg-medium",
  low: "bg-low",
};

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${urgencyStyles[urgency]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${urgencyDot[urgency]}`} />
      {urgency}
    </span>
  );
}

export function PriorityRing({ score }: { score: number }) {
  const size = 56;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color =
    score >= 90 ? "var(--critical)" : score >= 75 ? "var(--high)" : score >= 55 ? "var(--medium)" : "var(--low)";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--muted)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center font-display text-sm font-semibold">{score}</div>
    </div>
  );
}

export function CaseRow({ c }: { c: FamilyCase }) {
  return (
    <Link
      to="/case/$caseId"
      params={{ caseId: c.id }}
      className="group flex items-center gap-4 rounded-xl border bg-surface p-4 transition-all hover:border-primary/40 hover:shadow-sm"
    >
      <PriorityRing score={c.priority} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-display text-base font-semibold">{c.family}</h3>
          <span className="text-xs text-muted-foreground">#{c.id}</span>
          <UrgencyBadge urgency={c.urgency} />
        </div>
        {c.crisis && (
          <div className="mt-1 flex items-center gap-1.5 text-sm text-critical">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span className="truncate">{c.crisis}</span>
          </div>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{c.location}</span>
          <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" />{c.members} members</span>
          <span>{c.income}</span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}
