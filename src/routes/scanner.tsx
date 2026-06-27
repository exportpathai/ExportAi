import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  Camera,
  Upload,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Sparkles,
  CheckCircle2,
  Loader2,
  ChevronDown,
} from "lucide-react";

export const Route = createFileRoute("/scanner")({
  head: () => ({
    meta: [
      { title: "Compliance Scanner · ExportPath AI" },
      {
        name: "description",
        content:
          "Photograph or upload fertilizer and pesticide labels for instant compliance analysis.",
      },
    ],
  }),
  component: Scanner,
});

interface Market {
  code: string;
  name: string;
  banCount: number;
  certifiedStandard: string;
}

interface ScanResult {
  scanId: string;
  productName: string;
  market: string;
  status: "safe" | "caution" | "risk";
  flaggedSubstances: string[];
  confidence: number;
  explanation: string;
  alternatives: Array<{ t: string; desc: string; price: string }>;
  scannedAt: string;
}

function Scanner() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [markets, setMarkets] = useState<Market[]>([]);
  const [selectedMarket, setSelectedMarket] = useState("EU market");
  const [loading, setLoading] = useState(false);
  const [scansHistory, setScansHistory] = useState<ScanResult[]>([]);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);

  // Load markets list and previous scans
  useEffect(() => {
    fetch("/api/scanner/markets")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          setMarkets(data);
        }
      })
      .catch((err) => console.error("Error loading markets:", err));

    const userId = user?.uid || "guest";
    fetch(`/api/scanner/results/scan-prev-1?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setCurrentResult(data);
          setScansHistory([data]);
        }
      })
      .catch((err) => console.error("Error loading initial scan result:", err));
  }, [user]);

  // Handle chemical label scanner upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await processFile(file);
  };

  const processFile = async (file: File) => {
    setLoading(true);
    const userId = user?.uid || "guest";

    // Read file as base64 string
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;

      try {
        const response = await fetch("/api/scanner/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId,
          },
          body: JSON.stringify({
            market: selectedMarket,
            image: base64String,
          }),
        });

        const result = await response.json();
        if (result && !result.error) {
          setCurrentResult(result);
          setScansHistory((prev) => [result, ...prev]);
        }
      } catch (error) {
        console.error("Compliance scanning failed:", error);
      } finally {
        setLoading(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const triggerPresetScan = async () => {
    setLoading(true);
    const userId = user?.uid || "guest";

    try {
      const response = await fetch("/api/scanner/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({
          market: selectedMarket,
          image: null, // Triggers fallback preset scan
        }),
      });

      const result = await response.json();
      if (result && !result.error) {
        setCurrentResult(result);
        setScansHistory((prev) => [result, ...prev]);
      }
    } catch (error) {
      console.error("Error running preset scan:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: "safe" | "caution" | "risk") => {
    if (status === "risk") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive">
          <AlertOctagon className="h-3.5 w-3.5" /> High Risk · Rejected
        </span>
      );
    }
    if (status === "caution") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1.5 text-xs font-bold text-warning-foreground">
          <AlertTriangle className="h-3.5 w-3.5" /> Caution · Restricted
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-xs font-bold text-success">
        <CheckCircle2 className="h-3.5 w-3.5" /> Compliant · Safe
      </span>
    );
  };

  return (
    <AppShell>
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="h-3.5 w-3.5" /> Compliance Scanner
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Check if your input is safe to export
        </h1>
        <p className="mt-2 text-muted-foreground">
          Photograph or upload the label of any fertilizer or pesticide. We'll tell you if it's
          accepted in your target market — in plain language.
        </p>
      </div>

      {/* Market Selector */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold text-foreground">Target Export Market:</label>
        <div className="relative inline-block">
          <select
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
            className="appearance-none h-11 rounded-full border border-border bg-card pl-4 pr-10 text-sm font-semibold shadow-soft outline-none focus:border-primary cursor-pointer"
          >
            <option value="EU market">European Union (MRL limits)</option>
            <option value="Japan MAFF">Japan (MAFF standards)</option>
            <option value="United States (FDA)">United States (FDA/USDA)</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 pointer-events-none text-muted-foreground" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
        {/* Upload card */}
        <div className="rounded-2xl border border-dashed border-primary/40 bg-primary-soft/40 p-6 shadow-soft flex flex-col justify-between">
          <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-border bg-card p-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lift">
              <Camera className="h-6 w-6" />
            </span>
            <p className="mt-4 font-display text-lg font-bold">Snap the label</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Hold steady and capture the full ingredient list for the best results.
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-95 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                Upload photo
              </button>
              <button
                onClick={triggerPresetScan}
                disabled={loading}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50"
              >
                Test preset scan
              </button>
            </div>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            Supported regulations: 🇪🇺 EU · 🇯🇵 Japan MAFF · 🇺🇸 US FDA · 🇬🇧 UK HSE
          </p>
        </div>

        {/* Result preview */}
        {currentResult ? (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Scan results
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">{currentResult.productName}</h2>
                <p className="text-sm text-muted-foreground">
                  Target market: {currentResult.market}
                </p>
              </div>
              {getStatusBadge(currentResult.status)}
            </div>

            {/* Risk meter */}
            <div className="mt-5">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={
                    "h-full rounded-full transition-all duration-500 " +
                    (currentResult.status === "risk"
                      ? "w-full bg-destructive"
                      : currentResult.status === "caution"
                        ? "w-2/3 bg-warning"
                        : "w-1/3 bg-success")
                  }
                />
              </div>
              <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span className={currentResult.status === "safe" ? "text-success font-bold" : ""}>
                  Safe
                </span>
                <span
                  className={
                    currentResult.status === "caution" ? "text-warning-foreground font-bold" : ""
                  }
                >
                  Caution
                </span>
                <span
                  className={currentResult.status === "risk" ? "text-destructive font-bold" : ""}
                >
                  Risk
                </span>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div
                className={
                  "rounded-xl border p-4 " +
                  (currentResult.status === "risk"
                    ? "border-destructive/20 bg-destructive/5"
                    : currentResult.status === "caution"
                      ? "border-warning/30 bg-warning/10"
                      : "border-success/20 bg-success/5")
                }
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={
                      "h-4 w-4 " +
                      (currentResult.status === "risk"
                        ? "text-destructive"
                        : currentResult.status === "caution"
                          ? "text-warning-foreground"
                          : "text-success")
                    }
                  />
                  <p
                    className={
                      "text-sm font-semibold " +
                      (currentResult.status === "risk"
                        ? "text-destructive"
                        : currentResult.status === "caution"
                          ? "text-warning-foreground"
                          : "text-success")
                    }
                  >
                    {currentResult.status === "safe" ? "Status check" : "Flagged substances"}
                  </p>
                </div>
                <p className="mt-1 font-display text-lg font-bold">
                  {currentResult.flaggedSubstances.length > 0
                    ? currentResult.flaggedSubstances.join(", ")
                    : "None detected"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {currentResult.status === "safe"
                    ? "Fully cleared for export"
                    : `Subject to restriction in ${currentResult.market}.`}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Scan confidence</p>
                </div>
                <p className="mt-1 font-display text-lg font-bold">
                  {Math.round(currentResult.confidence * 100)}%
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Verified against regulatory database.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm font-semibold text-foreground">Why this matters</p>
              <p className="mt-1 text-sm text-muted-foreground">{currentResult.explanation}</p>
            </div>

            {currentResult.alternatives && currentResult.alternatives.length > 0 && (
              <div className="mt-5">
                <p className="text-sm font-semibold text-foreground">
                  Approved organic alternatives
                </p>
                <ul className="mt-2 space-y-2">
                  {currentResult.alternatives.map((a) => (
                    <li
                      key={a.t}
                      className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5"
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-success/15 text-success">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{a.t}</p>
                        <p className="text-xs text-muted-foreground">{a.desc}</p>
                      </div>
                      <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md">
                        {a.price}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card flex items-center justify-center text-center">
            <div className="max-w-xs">
              <ShieldCheck className="h-10 w-10 text-muted-foreground mx-auto" />
              <p className="mt-3 font-semibold text-muted-foreground">Awaiting input scan</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Select a market, click "Upload photo" or test with our smart presets to view active
                chemical compliance audits instantly.
              </p>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
