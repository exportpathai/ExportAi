/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import * as LucideIcons from "lucide-react";
import {
  ShieldCheck,
  ScanLine,
  Truck,
  CloudSun,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Award,
} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · ExportPath AI" },
      {
        name: "description",
        content: "Your export readiness, compliance status, and next actions at a glance.",
      },
    ],
  }),
  component: Dashboard,
});

interface StatProps {
  label: string;
  value: string;
  hint: string;
  tone: string;
  icon: React.ComponentType<{ className?: string }>;
}

function Stat({ label, value, hint, tone, icon: Icon }: StatProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={"grid h-9 w-9 place-items-center rounded-xl " + tone}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function Dashboard() {
  const { userProfile, user } = useAuth();
  const [stats, setStats] = useState({
    readinessScore: 82,
    complianceFlags: 2,
    activeListings: 4,
    walletBalance: 8250,
  });
  const [readiness, setReadiness] = useState([
    { l: "Farm registration", v: 100 },
    { l: "Input compliance", v: 70 },
    { l: "Certification (GlobalG.A.P.)", v: 85 },
    { l: "Logistics & cold chain", v: 75 },
  ]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [actions, setActions] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [weather, setWeather] = useState({
    location: "Kisii County",
    temperature: 22,
    humidity: 78,
    wind: 12,
    summary: "Heavy rainfall expected in 2 days. Plan accordingly.",
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    const userId = user?.uid || "guest";
    const headers = { "x-user-id": userId };

    try {
      const [statsData, readinessData, alertsData, actionsData, tasksData, weatherData] =
        await Promise.all([
          fetch(`/api/dashboard/stats?userId=${userId}`, { headers }).then((res) => res.json()),
          fetch(`/api/dashboard/readiness?userId=${userId}`, { headers }).then((res) => res.json()),
          fetch(`/api/dashboard/alerts?userId=${userId}`, { headers }).then((res) => res.json()),
          fetch(`/api/dashboard/actions?userId=${userId}`, { headers }).then((res) => res.json()),
          fetch(`/api/tasks?userId=${userId}`, { headers }).then((res) => res.json()),
          fetch(
            `/api/weather?location=${encodeURIComponent(userProfile?.farmLocation || "Kisii County")}`,
            { headers },
          ).then((res) => res.json()),
        ]);

      if (statsData) setStats(statsData);
      if (readinessData) {
        setReadiness([
          { l: "Farm registration", v: readinessData.farmRegistration },
          { l: "Input compliance", v: readinessData.inputCompliance },
          { l: "Certification (GlobalG.A.P.)", v: readinessData.certification },
          { l: "Logistics & cold chain", v: readinessData.logistics },
        ]);
      }
      if (alertsData) setAlerts(alertsData);
      if (actionsData) setActions(actionsData);
      if (tasksData) setTasks(tasksData);
      if (weatherData) setWeather(weatherData);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, userProfile]);

  const welcomeName = userProfile?.name ? userProfile.name.split(" ")[0] : "John";

  return (
    <AppShell>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Karibu tena 👋</p>
          <h1 className="truncate font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Welcome back, {welcomeName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here's what's happening with your farm today.
          </p>
        </div>
        <Link
          to="/scanner"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-95"
        >
          <ScanLine className="h-4 w-4" /> Scan input
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Export Readiness"
          value={`${stats.readinessScore}/100`}
          hint="On track for May export window"
          tone="bg-primary-soft text-primary"
          icon={Award}
        />
        <Stat
          label="Compliance Status"
          value={`${stats.complianceFlags} flags`}
          hint={
            stats.complianceFlags > 0 ? `${stats.complianceFlags} review needed` : "All compliant"
          }
          tone="bg-warning/20 text-warning-foreground"
          icon={ShieldCheck}
        />
        <Stat
          label="Active Listings"
          value={`${stats.activeListings}`}
          hint="2 expiring soon"
          tone="bg-accent text-accent-foreground"
          icon={TrendingUp}
        />
        <Stat
          label="Wallet Balance"
          value={`KES ${stats.walletBalance.toLocaleString()}`}
          hint="Available for withdrawal"
          tone="bg-[color-mix(in_oklab,var(--info)_15%,white)] text-info"
          icon={Truck}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Readiness big card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold">Export Readiness Score</h2>
              <p className="text-sm text-muted-foreground">
                {userProfile?.cropType || "Maize"} · {userProfile?.farmLocation || "Kisii County"} ·{" "}
                {userProfile?.targetMarkets?.[0] || "EU"} market
              </p>
            </div>
            <span className="rounded-full bg-success/15 px-3 py-1 text-xs font-semibold text-success">
              On track
            </span>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 36 36" className="h-32 w-32 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="var(--muted)"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${stats.readinessScore} 100`}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <p className="font-display text-3xl font-extrabold text-primary">
                    {stats.readinessScore}
                  </p>
                  <p className="-mt-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    of 100
                  </p>
                </div>
              </div>
            </div>
            <ul className="w-full flex-1 space-y-3 text-sm">
              {readiness.map((r) => (
                <li key={r.l}>
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">{r.l}</span>
                    <span className="font-semibold text-muted-foreground">{r.v}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${r.v}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Risk alerts */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-destructive/10 text-destructive">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h2 className="font-display text-lg font-bold">Risk Alerts</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm max-h-[220px] overflow-y-auto pr-1">
            {alerts.length > 0 ? (
              alerts.map((a) => (
                <li
                  key={a.id}
                  className={
                    "rounded-xl border p-3 " +
                    (a.severity === "high"
                      ? "border-destructive/20 bg-destructive/5"
                      : a.severity === "medium"
                        ? "border-warning/30 bg-warning/10"
                        : "border-info/30 bg-info/10")
                  }
                >
                  <p
                    className={
                      "font-semibold " +
                      (a.severity === "high"
                        ? "text-destructive"
                        : a.severity === "medium"
                          ? "text-warning-foreground"
                          : "text-info")
                    }
                  >
                    {a.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{a.description}</p>
                </li>
              ))
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No active risk alerts.
              </p>
            )}
          </ul>
        </div>
      </div>

      {/* Next actions + tasks */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Recommended next actions</h2>
            <span className="text-xs text-muted-foreground">AI-curated for you</span>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {actions.map((row) => {
              const IconComp = (LucideIcons as any)[row.icon] || ShieldCheck;
              return (
                <li key={row.t} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                  <span
                    className={"grid h-9 w-9 shrink-0 place-items-center rounded-xl " + row.tone}
                  >
                    <IconComp className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">{row.t}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{row.d}</p>
                  </div>
                  <Link
                    to={row.cta}
                    className="inline-flex shrink-0 items-center gap-1 self-center rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    {row.ctaLabel} <ArrowRight className="h-3 w-3" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Upcoming tasks */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-bold">Upcoming tasks</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {tasks.map((t) => {
              const isDone = t.status === "done";
              return (
                <li
                  key={t.id}
                  className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={async () => {
                    if (isDone) return;
                    try {
                      const res = await fetch(
                        `/api/tasks/${t.id}/complete?userId=${user?.uid || "guest"}`,
                        {
                          method: "POST",
                        },
                      );
                      if (res.ok) {
                        setTasks((prev) =>
                          prev.map((item) =>
                            item.id === t.id ? { ...item, status: "done" } : item,
                          ),
                        );
                        // Hot reload stats
                        const sRes = await fetch(
                          `/api/dashboard/stats?userId=${user?.uid || "guest"}`,
                        );
                        if (sRes.ok) {
                          const sData = await sRes.json();
                          setStats(sData);
                        }
                      }
                    } catch (err) {
                      console.error("Failed to complete task:", err);
                    }
                  }}
                >
                  <span
                    className={
                      "grid h-7 w-7 place-items-center rounded-full " +
                      (isDone ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")
                    }
                  >
                    {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={
                        "truncate font-medium " +
                        (isDone ? "text-muted-foreground line-through" : "text-foreground")
                      }
                    >
                      {t.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{t.dueDate || t.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom row — weather + assistant */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center gap-2">
            <CloudSun className="h-5 w-5 text-info" />
            <h2 className="font-display text-lg font-bold">AI Weather Forecast</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{weather.location}</p>
          <div className="mt-4 flex items-end gap-4">
            <p className="font-display text-5xl font-extrabold">
              {weather.temperature}°<span className="text-2xl text-muted-foreground">C</span>
            </p>
            <div className="text-xs text-muted-foreground">
              <p>Cloudy · {weather.humidity}% humidity</p>
              <p>Wind {weather.wind} km/h</p>
            </div>
          </div>
          <p className="mt-4 rounded-lg bg-info/10 px-3 py-2 text-xs text-info">
            {weather.summary}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-bold">Ask your AI advisor</h2>
            </div>
            <Link to="/assistant" className="text-xs font-semibold text-primary">
              Open chat →
            </Link>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {[
              "What pesticides are EU-approved for maize?",
              "How do I get a phytosanitary certificate?",
              "Je, ni bima gani inafaa shamba langu?",
            ].map((q) => (
              <Link
                key={q}
                to="/assistant"
                search={{ q }}
                className="rounded-xl border border-border bg-background p-3 text-left text-sm text-foreground hover:bg-muted"
              >
                {q}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
