/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  Sprout,
  Truck,
  PackageCheck,
  Shield,
  CheckCircle2,
  ArrowRight,
  X,
  Loader2,
  FileCheck,
} from "lucide-react";

export const Route = createFileRoute("/insurance")({
  head: () => ({
    meta: [
      { title: "Insurance Hub · ExportPath AI" },
      {
        name: "description",
        content: "Crop, transit, and cargo insurance explained in plain language.",
      },
    ],
  }),
  component: Insurance,
});

const products = [
  {
    id: "ins-crop",
    i: Sprout,
    t: "Crop Insurance",
    d: "Protects your harvest from drought, flooding, pests, and disease.",
    p: "KES 850 / acre",
    cover: "Up to KES 200,000 / acre",
    bullets: ["Weather-indexed payouts", "Pays out in 7 days", "No claim forms"],
    tone: "bg-primary-soft text-primary",
    rate: 850,
    unit: "acre",
  },
  {
    id: "ins-transit",
    i: Truck,
    t: "Transit Insurance",
    d: "Covers your goods while moving from farm to port or buyer.",
    p: "0.5% of shipment value",
    cover: "Full valuation covered",
    bullets: ["Cold-chain failure included", "Accident & theft", "Per-shipment cover"],
    tone: "bg-accent text-accent-foreground",
    rate: 0.005,
    unit: "shipment valuation",
  },
  {
    id: "ins-cargo",
    i: PackageCheck,
    t: "Cargo Protection",
    d: "International cargo cover from port of origin to buyer warehouse.",
    p: "0.4% of cargo value",
    cover: "Up to USD 50,000",
    bullets: ["Lloyd's-backed underwriting", "Multi-modal transport", "Buyer-friendly proof"],
    tone: "bg-[color-mix(in_oklab,var(--info)_15%,white)] text-info",
    rate: 0.004,
    unit: "cargo valuation",
  },
];

function Insurance() {
  const { user, userProfile } = useAuth();
  const [activeProduct, setActiveProduct] = useState<any | null>(null);
  const [inputVal, setInputVal] = useState<number>(5); // default acreage or valuation
  const [loading, setLoading] = useState(false);
  const [quoteResult, setQuoteResult] = useState<any | null>(null);

  const calculatePremium = (prod: any, amount: number) => {
    if (prod.id === "ins-crop") {
      return amount * prod.rate;
    }
    return amount * prod.rate;
  };

  const handleGetQuote = async () => {
    if (!activeProduct) return;
    setLoading(true);

    const userId = user?.uid || "guest";
    const premium = calculatePremium(activeProduct, inputVal);

    try {
      const response = await fetch("/api/insurance/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({
          productId: activeProduct.id,
          productName: activeProduct.t,
          inputMetric: activeProduct.unit,
          inputValue: inputVal,
          premium,
          coverageAmount: activeProduct.id === "ins-crop" ? inputVal * 200000 : inputVal,
          farmLocation: userProfile?.farmLocation || "Kisii County",
        }),
      });

      const data = await response.json();
      if (data && !data.error) {
        setQuoteResult(data);
      }
    } catch (err) {
      console.error("Quote creation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <Shield className="h-3.5 w-3.5" /> Insurance Hub
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Financial safety for every season
        </h1>
        <p className="mt-2 text-muted-foreground">
          Recommended only when it fits your farm and budget. No hidden fees. Claims paid in days,
          not months.
        </p>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {products.map((p) => (
          <article
            key={p.t}
            className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className={"grid h-12 w-12 place-items-center rounded-2xl " + p.tone}>
                  <p.i className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
                  Recommended
                </span>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold">{p.t}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Starting at</dt>
                  <dd className="mt-0.5 font-display text-sm font-bold text-foreground">{p.p}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Cover</dt>
                  <dd className="mt-0.5 font-display text-sm font-bold text-foreground">
                    {p.cover}
                  </dd>
                </div>
              </dl>

              <ul className="mt-4 space-y-2 text-sm">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span className="text-foreground">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => {
                setActiveProduct(p);
                setInputVal(p.id === "ins-crop" ? 5 : 250000);
                setQuoteResult(null);
              }}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-95"
            >
              Get a quote <ArrowRight className="h-4 w-4" />
            </button>
          </article>
        ))}
      </div>

      {/* Quote Dialog / Side panel */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-card relative">
            <button
              onClick={() => setActiveProduct(null)}
              className="absolute right-4 top-4 p-1 rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-xl font-bold">Insurance Quote Builder</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Custom policy calculator for {activeProduct.t}
            </p>

            {quoteResult ? (
              <div className="mt-5 space-y-4">
                <div className="p-4 rounded-xl bg-success/15 border border-success/20 text-center">
                  <FileCheck className="h-10 w-10 text-success mx-auto" />
                  <p className="font-bold text-success mt-2">Dynamic Quote Created!</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Quote reference:{" "}
                    <span className="font-mono font-semibold text-foreground">
                      {quoteResult.quoteId}
                    </span>
                  </p>
                </div>

                <div className="divide-y divide-border text-sm">
                  <div className="py-2 flex justify-between">
                    <span className="text-muted-foreground">Product Type:</span>
                    <span className="font-medium text-foreground">{quoteResult.productName}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-muted-foreground">Basis valuation:</span>
                    <span className="font-medium text-foreground">
                      {inputVal.toLocaleString()}{" "}
                      {activeProduct.id === "ins-crop" ? "Acres" : "KES value"}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-muted-foreground">Max Coverage Limit:</span>
                    <span className="font-medium text-foreground">
                      KES {quoteResult.coverageAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between bg-primary-soft/30 px-2 rounded-lg font-bold">
                    <span className="text-primary">Calculated Premium:</span>
                    <span className="text-primary">KES {quoteResult.premium.toLocaleString()}</span>
                  </div>
                </div>

                <div className="bg-muted/50 p-3 rounded-lg text-[11px] text-muted-foreground">
                  🔒 Weather-indexed premium underwriting secured by KEPHIS & APA Insurance
                  partners. Click proceed to finalize policy binding.
                </div>

                <button
                  onClick={() => setActiveProduct(null)}
                  className="w-full h-11 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-soft"
                >
                  Confirm & Bind Policy
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                    Enter{" "}
                    {activeProduct.unit === "acre"
                      ? "Farm size (Acres)"
                      : `Shipment valuation (KES)`}
                  </label>
                  <input
                    type="number"
                    value={inputVal}
                    onChange={(e) => setInputVal(Math.max(1, parseInt(e.target.value) || 0))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-bold text-foreground outline-none focus:border-primary"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {activeProduct.id === "ins-crop"
                      ? "Recommended crop index premium pricing KES 850 per acre."
                      : "Recommended transit cover priced at 0.4%–0.5% valuation."}
                  </p>
                </div>

                <div className="bg-muted/40 p-4 rounded-xl border border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Premium estimate</span>
                    <span className="font-bold text-foreground">
                      KES {calculatePremium(activeProduct, inputVal).toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleGetQuote}
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-soft flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Generate quote
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trust block */}
      <section className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-extrabold text-primary">7 days</p>
            <p className="mt-1 text-sm text-muted-foreground">Average claim payout time</p>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold text-primary">98%</p>
            <p className="mt-1 text-sm text-muted-foreground">Claims approved on first review</p>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold text-primary">12k+</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Farmers protected across East Africa
            </p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
