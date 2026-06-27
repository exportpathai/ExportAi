import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  ScanLine,
  CheckCircle2,
  Tractor,
  Wallet,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Sparkles,
  TrendingUp,
  Truck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ExportPath AI — From Farm to Market, Without the Guesswork" },
      {
        name: "description",
        content:
          "Guidance on export compliance, financing, logistics, certification, and risk management for smallholder farmers — in one trusted place.",
      },
      { property: "og:title", content: "ExportPath AI" },
      {
        property: "og:description",
        content: "From farm to export market — guidance, compliance, and confidence.",
      },
    ],
  }),
  component: Home,
});

const actions = [
  {
    to: "/scanner",
    title: "Scan Input",
    desc: "Check fertilizer & pesticide safety",
    icon: ScanLine,
    tone: "bg-primary-soft text-primary",
  },
  {
    to: "/roadmap",
    title: "Check Export Readiness",
    desc: "See your step-by-step path",
    icon: CheckCircle2,
    tone: "bg-accent text-accent-foreground",
  },
  {
    to: "/marketplace",
    title: "Find Equipment",
    desc: "Tractors, trucks & storage",
    icon: Tractor,
    tone: "bg-[color-mix(in_oklab,var(--info)_15%,white)] text-info",
  },
  {
    to: "/insurance",
    title: "Explore Financing",
    desc: "Insurance & crop protection",
    icon: Wallet,
    tone: "bg-[color-mix(in_oklab,var(--earth)_15%,white)] text-earth",
  },
] as const;

function Home() {
  const { userProfile } = useAuth();
  const [metrics, setMetrics] = useState({
    farmersGuided: "12k+",
    complianceAccuracy: "98%",
    exportMarkets: "7",
  });

  useEffect(() => {
    fetch("/api/home/metrics")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data) {
          setMetrics({
            farmersGuided: (data.farmersGuided / 1000).toFixed(0) + "k+",
            complianceAccuracy: data.complianceAccuracy + "%",
            exportMarkets: String(data.exportMarkets),
          });
        }
      })
      .catch((err) => console.warn("Error loading home metrics:", err));
  }, []);

  return (
    <AppShell>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-card">
        <div
          className="absolute inset-0 -z-10 opacity-90"
          style={{
            background:
              "radial-gradient(60% 80% at 85% 10%, color-mix(in oklab, var(--primary) 18%, transparent), transparent 60%), radial-gradient(50% 60% at 10% 100%, color-mix(in oklab, var(--accent) 50%, transparent), transparent 60%), linear-gradient(180deg, white, color-mix(in oklab, var(--primary-soft) 60%, white))",
          }}
        />
        <div className="grid gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> AI advisor for export farmers
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              From Farm to Market,
              <br />
              <span className="text-primary">Without the Guesswork.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Get guidance on export compliance, financing, logistics, certification, and risk
              management — all in one place, in plain English or Kiswahili.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5"
              >
                Open my dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/scanner"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <ScanLine className="h-4 w-4" /> Scan an input
              </Link>
            </div>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 text-left">
              {[
                { k: metrics.farmersGuided, v: "Farmers guided" },
                { k: metrics.complianceAccuracy, v: "Compliance accuracy" },
                { k: metrics.exportMarkets, v: "Export markets" },
              ].map((s) => (
                <div key={s.v}>
                  <dt className="font-display text-2xl font-bold text-foreground">{s.k}</dt>
                  <dd className="text-xs text-muted-foreground">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Hero card mock */}
          <div className="relative">
            <div className="rounded-3xl border border-border bg-background/80 p-5 shadow-card backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                    <Leaf className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-foreground">Export Readiness</p>
                    <p className="font-display text-lg font-bold">
                      {userProfile?.farmLocation || "Kisii County"} ·{" "}
                      {userProfile?.cropType || "Maize"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
                  On track
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-baseline justify-between">
                  <p className="text-sm text-muted-foreground">Readiness score</p>
                  <p className="font-display text-3xl font-extrabold text-primary">
                    82<span className="text-base text-muted-foreground">/100</span>
                  </p>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-primary to-success" />
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm">
                {[
                  { i: ShieldCheck, t: "GlobalG.A.P. application submitted", ok: true },
                  { i: TrendingUp, t: "Input safety scan: 2 items flagged", ok: false },
                  { i: Truck, t: "Cold-chain logistics booked for May 20", ok: true },
                ].map((r) => (
                  <li
                    key={r.t}
                    className="flex items-start gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5"
                  >
                    <span
                      className={
                        "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full " +
                        (r.ok
                          ? "bg-success/15 text-success"
                          : "bg-warning/20 text-warning-foreground")
                      }
                    >
                      <r.i className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-foreground">{r.t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pointer-events-none absolute -bottom-6 -right-4 hidden h-28 w-28 rounded-full bg-accent blur-2xl sm:block" />
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              What would you like to do?
            </h2>
            <p className="text-sm text-muted-foreground">
              Start with one step — we'll guide the rest.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {actions.map((a) => (
            <Link
              key={a.to}
              to={a.to}
              className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className={"grid h-12 w-12 place-items-center rounded-xl " + a.tone}>
                <a.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold">{a.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{a.desc}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Start{" "}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Why trust */}
      <section className="mt-12 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10">
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            {
              i: ShieldCheck,
              t: "Trusted compliance",
              d: "AI scans labels against KEPHIS, EU and global standards. Every flag is explained in plain language.",
            },
            {
              i: Truck,
              t: "Logistics that arrive",
              d: "Refrigerated trucks, storage, and harvest services from vetted partners across the region.",
            },
            {
              i: Wallet,
              t: "Financial safety net",
              d: "Crop, transit and cargo insurance — recommended only when it fits your farm and budget.",
            },
          ].map((f) => (
            <div key={f.t}>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary">
                <f.i className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{f.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
