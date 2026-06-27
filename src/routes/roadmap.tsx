/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import * as LucideIcons from "lucide-react";
import {
  CheckCircle2,
  Circle,
  Loader,
  ChevronRight,
  ArrowRight,
  Loader2,
  Leaf,
} from "lucide-react";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Export Roadmap · ExportPath AI" },
      {
        name: "description",
        content: "Your step-by-step pathway from farm setup to export shipment.",
      },
    ],
  }),
  component: Roadmap,
});

function StatusPill({ s }: { s: string }) {
  if (s === "done")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-[11px] font-semibold text-success">
        <CheckCircle2 className="h-3 w-3" /> Complete
      </span>
    );
  if (s === "current")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
        <Loader className="h-3 w-3 animate-spin" /> Active Phase
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
      <Circle className="h-3 w-3" /> Upcoming
    </span>
  );
}

function Roadmap() {
  const { user, userProfile } = useAuth();
  const [steps, setSteps] = useState<any[]>([]);
  const [progressPct, setProgressPct] = useState(0);
  const [guidance, setGuidance] = useState("");
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const fetchRoadmap = async () => {
    const userId = user?.uid || "guest";
    try {
      const response = await fetch(`/api/roadmap?userId=${userId}`);
      const data = await response.json();
      if (data && !data.error) {
        setSteps(data.steps || []);
        setProgressPct(data.progressPercentage || 0);
        setGuidance(data.nextGuidance || "");
      }
    } catch (err) {
      console.error("Failed to load roadmap:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleStepComplete = async (stepId: string, currentStatus: string) => {
    if (currentStatus === "done") return;
    setCompletingId(stepId);

    const userId = user?.uid || "guest";
    try {
      const response = await fetch(`/api/roadmap/step/${stepId}/complete?userId=${userId}`, {
        method: "POST",
      });

      if (response.ok) {
        await fetchRoadmap();
      }
    } catch (err) {
      console.error("Step completion failed:", err);
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-primary flex items-center gap-1.5">
          <Leaf className="h-4 w-4" />
          {userProfile?.cropType || "Maize"} · {userProfile?.targetMarkets?.[0] || "EU"} market
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Your export roadmap
        </h1>
        <p className="mt-1 text-muted-foreground">
          Each step builds on the last. We'll guide you through every milestone.
        </p>
      </div>

      {loading ? (
        <div className="mt-12 flex flex-col items-center justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground mt-4">
            Loading your export journey milestones...
          </p>
        </div>
      ) : (
        <>
          {/* Progress Banner */}
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-sm font-semibold">Overall progress</p>
                <p className="text-xs text-muted-foreground mt-0.5">{guidance}</p>
              </div>
              <p className="font-display text-lg font-bold text-primary">{progressPct}%</p>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Timeline */}
          <ol className="relative mt-8 space-y-4 before:absolute before:left-[27px] before:top-2 before:bottom-2 before:w-px before:bg-border">
            {steps.map((step, idx) => {
              const IconComp = (LucideIcons as any)[step.icon] || LucideIcons.Circle;
              const isDone = step.status === "done";
              const isCurrent = step.status === "current";
              const isCompleting = completingId === step.stepId;

              return (
                <li key={step.stepId} className="relative pl-16">
                  <span
                    onClick={() => handleStepComplete(step.stepId, step.status)}
                    className={
                      "absolute left-0 top-1 grid h-[56px] w-[56px] place-items-center rounded-2xl border cursor-pointer transition-all hover:scale-105 " +
                      (isDone
                        ? "border-success bg-success text-success-foreground"
                        : isCurrent
                          ? "border-primary bg-primary text-primary-foreground shadow-lift"
                          : "border-border bg-card text-muted-foreground")
                    }
                  >
                    {isCompleting ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <IconComp className="h-6 w-6" />
                    )}
                  </span>
                  <div
                    onClick={() => handleStepComplete(step.stepId, step.status)}
                    className={
                      "rounded-2xl border p-5 shadow-soft transition-all cursor-pointer " +
                      (isCurrent
                        ? "border-primary bg-card"
                        : isDone
                          ? "border-border bg-card/60"
                          : "border-border bg-card hover:border-primary/25")
                    }
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Phase {idx + 1}
                        </p>
                        <h3 className="font-display text-lg font-bold">{step.title}</h3>
                      </div>
                      <StatusPill s={step.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>

                    {isCurrent && (
                      <div className="mt-4 rounded-xl bg-primary-soft p-3 text-sm flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-primary">
                            Next required action: Click to mark complete
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Completing this milestone instantly boosts your Export Readiness score.
                          </p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-primary shrink-0" />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </AppShell>
  );
}
