import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, ClipboardList, MapPin, Users } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { CaseRow } from "@/components/case-bits";
import { CASES, CRISIS_ALERTS } from "@/lib/cases-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SahaayAI — Caseworker Dashboard" },
      { name: "description", content: "Ranked family cases, crisis alerts, and AI-powered welfare recommendations for NGO caseworkers." },
      { property: "og:title", content: "SahaayAI — Caseworker Dashboard" },
      { property: "og:description", content: "Ranked family cases, crisis alerts, and AI-powered welfare recommendations." },
    ],
  }),
  component: Dashboard,
});

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="rounded-xl border bg-surface p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 font-display text-2xl font-semibold ${tone ?? ""}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Dashboard() {
  const ranked = [...CASES].sort((a, b) => b.priority - a.priority);
  const critical = ranked.filter((c) => c.urgency === "critical").length;

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">Good morning, Aarti</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {ranked.length} active families · {critical} critical this week
            </p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
            <ClipboardList className="h-4 w-4" /> New intake
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Critical" value={String(critical)} sub="Needs action ≤ 7 days" tone="text-critical" />
          <Stat label="Open cases" value={String(ranked.length)} sub="Across 3 districts" />
          <Stat label="Schemes matched" value="17" sub="This week by AI" />
          <Stat label="Docs missing" value="9" sub="Blocking approvals" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Ranked family cases</h2>
              <span className="text-xs text-muted-foreground">Sorted by AI priority score</span>
            </div>
            <div className="space-y-2.5">
              {ranked.map((c) => <CaseRow key={c.id} c={c} />)}
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-xl border bg-surface p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="grid h-7 w-7 place-items-center rounded-full bg-critical/10 text-critical">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h2 className="font-display text-base font-semibold">Crisis alerts</h2>
              </div>
              <ul className="space-y-2.5">
                {CRISIS_ALERTS.map((a) => (
                  <li key={a.id} className="rounded-lg border-l-4 border-critical bg-critical/5 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium">{a.text}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">Case #{a.caseId} · {a.time}</div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-xl border bg-surface">
              <div className="flex items-center justify-between border-b p-4">
                <h2 className="font-display text-base font-semibold">Field map</h2>
                <span className="text-xs text-muted-foreground">Bihar · Jharkhand</span>
              </div>
              <div className="relative h-56 bg-[linear-gradient(135deg,oklch(0.96_0.02_240),oklch(0.94_0.03_180))]">
                <svg className="absolute inset-0 h-full w-full opacity-40" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M24 0H0V24" fill="none" stroke="oklch(0.85 0.02 240)" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#g)" />
                </svg>
                {CASES.slice(0, 5).map((c, i) => (
                  <div
                    key={c.id}
                    className="absolute"
                    style={{ left: `${15 + i * 16}%`, top: `${25 + (i % 3) * 22}%` }}
                  >
                    <div className={`grid h-7 w-7 place-items-center rounded-full text-[10px] font-semibold text-white shadow-md ${
                      c.urgency === "critical" ? "bg-critical" :
                      c.urgency === "high" ? "bg-high" :
                      c.urgency === "medium" ? "bg-medium" : "bg-low"
                    }`}>
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                  </div>
                ))}
                <div className="absolute bottom-2 right-2 rounded-md bg-surface/90 px-2 py-1 text-[10px] text-muted-foreground">
                  Map preview
                </div>
              </div>
              <div className="flex items-center gap-3 border-t p-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-critical" />Critical</span>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-high" />High</span>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-medium" />Medium</span>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-low" />Low</span>
              </div>
            </div>

            <div className="rounded-xl border bg-surface p-4">
              <h2 className="font-display text-base font-semibold">Coverage</h2>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-muted-foreground"><Users className="h-3.5 w-3.5" />Families reached</span><span className="font-medium">1,284</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Schemes activated (MTD)</span><span className="font-medium">312</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Avg. resolution</span><span className="font-medium">11 days</span></div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
