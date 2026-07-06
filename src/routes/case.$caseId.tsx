import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  AlertTriangle, ArrowLeft, CheckCircle2, FileWarning, MapPin, Phone, Sparkles, Users,
} from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { PriorityRing, UrgencyBadge } from "@/components/case-bits";
import { getCase } from "@/lib/cases-data";
import { fetchActionPlan } from "@/lib/api";

export const Route = createFileRoute("/case/$caseId")({
  loader: ({ params }) => {
    const c = getCase(params.caseId);
    if (!c) throw notFound();
    return { c };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.c.family} · SahaayAI` : "Case · SahaayAI" },
      { name: "description", content: "Family case detail, scheme matches, and AI action plan." },
    ],
  }),
  component: CaseDetail,
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="mx-auto max-w-2xl p-10 text-center">
        <h1 className="font-display text-xl font-semibold">Case not found</h1>
        <Link to="/" className="mt-4 inline-block text-sm text-primary hover:underline">Back to dashboard</Link>
      </div>
    </div>
  ),
});

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

type GeneratedStep = { step: string; owner: string; eta: string };
type GeneratedPlan = {
  summary?: string;
  decision?: string;
  steps?: GeneratedStep[];
  explanation?: string[];
  model?: string;
};

function CaseDetail() {
  const { c } = Route.useLoaderData() as { c: NonNullable<ReturnType<typeof getCase>> };
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null);
  const [aiStatus, setAiStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [aiError, setAiError] = useState<string | null>(null);

  const displayedSteps: GeneratedStep[] = generatedPlan?.steps?.length ? generatedPlan.steps : c.actionPlan;
  const modelLabel = generatedPlan?.model ? `Generated · ${generatedPlan.model}` : "AI-assisted plan";

  async function runAiPlan() {
    setAiStatus("loading");
    setAiError(null);
    try {
      const result = await fetchActionPlan(c.id);
      setGeneratedPlan(result.plan);
      setAiStatus("done");
    } catch (error) {
      setAiStatus("error");
      setAiError(error instanceof Error ? error.message : "Could not generate AI plan");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>

        <div className="mt-4 rounded-2xl border bg-surface p-5 sm:p-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <PriorityRing score={c.priority} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-display text-xl font-semibold sm:text-2xl">{c.family}</h1>
                  <UrgencyBadge urgency={c.urgency} />
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Head: <span className="text-foreground">{c.head}</span> · #{c.id}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{c.location}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" />{c.members} members</span>
                  <span>Income {c.income}</span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-2 text-sm hover:bg-muted">
                <Phone className="h-4 w-4" /> Call
              </button>
              <button
                onClick={runAiPlan}
                disabled={aiStatus === "loading"}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Sparkles className="h-4 w-4" /> {aiStatus === "loading" ? "Generating..." : "Run AI plan"}
              </button>
            </div>
          </div>

          {c.crisis && (
            <div className="mt-5 flex items-start gap-3 rounded-lg border-l-4 border-critical bg-critical/5 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-critical" />
              <div>
                <div className="text-sm font-medium text-critical">Active crisis</div>
                <div className="text-sm">{c.crisis}</div>
              </div>
            </div>
          )}
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Section title="AI action plan" action={<span className="text-xs text-muted-foreground">{modelLabel}</span>}>
              {generatedPlan?.summary && (
                <div className="mb-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
                  <div className="font-medium text-primary">AI summary</div>
                  <div className="mt-1 text-muted-foreground">{generatedPlan.summary}</div>
                  {generatedPlan.decision && <div className="mt-2 font-medium">Recommended decision: {generatedPlan.decision}</div>}
                </div>
              )}
              {aiStatus === "error" && (
                <div className="mb-3 rounded-lg border border-high/30 bg-high/10 p-3 text-sm text-high-foreground">
                  Could not call the live AI API. Showing the saved demo plan. {aiError}
                </div>
              )}
              <ol className="space-y-3">
                {displayedSteps.map((s, i) => (
                  <li key={i} className="flex gap-3 rounded-lg border bg-background p-3">
                    <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-sm font-semibold text-primary">
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{s.step}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">Owner: {s.owner} · ETA {s.eta}</div>
                    </div>
                    <button className="shrink-0 rounded-md border px-2 py-1 text-xs hover:bg-muted">Assign</button>
                  </li>
                ))}
              </ol>
              {generatedPlan?.explanation?.length ? (
                <div className="mt-4 rounded-lg border bg-background p-3">
                  <div className="mb-2 text-sm font-medium">Why this plan was generated</div>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    {generatedPlan.explanation.slice(0, 5).map((reason, index) => (
                      <li key={index}>• {reason}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Section>

            <Section title="Recommended schemes" action={<span className="text-xs text-muted-foreground">{c.schemes.length} matches</span>}>
              <div className="space-y-3">
                {c.schemes.map((s) => (
                  <div key={s.name} className="rounded-lg border bg-background p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-display text-sm font-semibold">{s.name}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{s.reason}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-low/15 px-2 py-0.5 text-xs font-medium text-low-foreground">
                          <CheckCircle2 className="h-3 w-3" /> {s.match}% match
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-primary">{s.benefit}</span>
                      <button className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                        Start application
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </div>

          <div className="space-y-6">
            <Section title="Missing documents">
              {c.missingDocs.length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-low-foreground">
                  <CheckCircle2 className="h-4 w-4 text-low" /> All required documents on file.
                </div>
              ) : (
                <ul className="space-y-2">
                  {c.missingDocs.map((d) => (
                    <li key={d} className="flex items-start gap-2 rounded-lg border bg-background p-3 text-sm">
                      <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-high" />
                      <span className="flex-1">{d}</span>
                      <button className="text-xs text-primary hover:underline">Upload</button>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title="Location">
              <div className="relative h-40 overflow-hidden rounded-lg bg-[linear-gradient(135deg,oklch(0.96_0.02_240),oklch(0.94_0.03_180))]">
                <svg className="absolute inset-0 h-full w-full opacity-40" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="gd" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M20 0H0V20" fill="none" stroke="oklch(0.85 0.02 240)" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#gd)" />
                </svg>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-critical text-white shadow-lg ring-4 ring-critical/25">
                    <MapPin className="h-4 w-4" />
                  </div>
                </div>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">{c.lat.toFixed(3)}, {c.lng.toFixed(3)}</div>
            </Section>

            <Section title="Timeline">
              <ol className="relative space-y-3 border-l pl-4">
                {c.timeline.map((t, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-primary" />
                    <div className="text-xs text-muted-foreground">{t.date}</div>
                    <div className="text-sm">{t.event}</div>
                  </li>
                ))}
              </ol>
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}
