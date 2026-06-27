import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell } from "@/components/app-shell";
import { Sparkles, Send, Languages, ShieldCheck, BookOpen, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/use-auth";

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      q: (search.q as string) || "",
    };
  },
  head: () => ({
    meta: [
      { title: "AI Assistant · ExportPath AI" },
      { name: "description", content: "Ask your AI agricultural advisor in English or Kiswahili." },
    ],
  }),
  component: Assistant,
});

type Msg = {
  from: "user" | "ai";
  text: string;
  sources?: (string | { title: string; link?: string })[];
};

const initial: Msg[] = [
  {
    from: "ai",
    text: "Habari John 👋 I'm your ExportPath advisor. I can help with compliance, certification, weather, financing, and export logistics. What would you like to know today?",
  },
];

const suggestions = [
  "How do I apply for GlobalG.A.P.?",
  "What does cargo insurance cover?",
  "Je, ni bei gani ya mahindi soko la EU?",
  "When should I harvest for best price?",
];

function Assistant() {
  const { user } = useAuth();
  const { q } = Route.useSearch();
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-send query if passed in via routing search parameters
  useEffect(() => {
    if (q) {
      send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  async function send(text: string) {
    const qText = text.trim();
    if (!qText) return;

    // Append user message
    setMsgs((m) => [...m, { from: "user", text: qText }]);
    setInput("");
    setLoading(true);

    // Append AI placeholder
    setMsgs((m) => [...m, { from: "ai", text: "..." }]);

    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user?.uid || "guest",
        },
        body: JSON.stringify({
          message: qText,
          history: msgs
            .filter((m) => m.text !== "...")
            .map((m) => ({
              role: m.from === "user" ? "user" : "model",
              text: m.text,
            })),
        }),
      });

      const data = await response.json();
      if (data && !data.error) {
        setMsgs((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            from: "ai",
            text: data.reply,
            sources: data.sources || [],
          };
          return updated;
        });
      } else {
        setMsgs((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            from: "ai",
            text: "I am having trouble connecting to my knowledge graph. Please verify your connection or try again shortly.",
          };
          return updated;
        });
      }
    } catch (err) {
      console.error("Assistant chat error:", err);
      setMsgs((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          from: "ai",
          text: "I couldn't reach the agricultural advisor server. Please check your network and make sure the server is healthy.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="flex min-h-[70vh] flex-col rounded-2xl border border-border bg-card shadow-card">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-lg font-bold">ExportPath Advisor</h1>
                <p className="text-xs text-muted-foreground">
                  Calm, knowledgeable, always available
                </p>
              </div>
            </div>
            <button className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted">
              <Languages className="h-3.5 w-3.5" /> EN / SW
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[500px]">
            {msgs.map((m, i) => (
              <div key={i} className={"flex gap-3 " + (m.from === "user" ? "justify-end" : "")}>
                {m.from === "ai" && (
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary self-start">
                    <Sparkles className="h-4 w-4" />
                  </span>
                )}
                <div
                  className={
                    "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed " +
                    (m.from === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm border border-border bg-background text-foreground")
                  }
                >
                  {m.text === "..." ? (
                    <div className="flex items-center gap-2 py-1 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span>Formulating compliance advice...</span>
                    </div>
                  ) : (
                    <p className="whitespace-pre-line">{m.text}</p>
                  )}

                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-3 border-t border-border pt-2">
                      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <BookOpen className="h-3 w-3" /> Sources
                      </p>
                      <ul className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                        {m.sources.map((s, idx) => {
                          const title = typeof s === "string" ? s : s.title;
                          const link = typeof s === "string" ? undefined : s.link;
                          const itemKey =
                            typeof s === "string" ? `s-${idx}-${s}` : `s-${idx}-${s.title}`;
                          return (
                            <li key={itemKey}>
                              ·{" "}
                              {link ? (
                                <a
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline hover:text-primary transition-colors inline-flex items-center gap-0.5"
                                >
                                  {title}
                                </a>
                              ) : (
                                title
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
                {m.from === "user" &&
                  (user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "User"}
                      className="h-8 w-8 shrink-0 rounded-xl object-cover border border-border shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-earth text-earth-foreground text-xs font-bold self-start">
                      {user?.displayName
                        ? user.displayName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)
                        : user?.email?.slice(0, 2).toUpperCase() || "JK"}
                    </span>
                  ))}
              </div>
            ))}
          </div>

          {/* Suggestions */}
          <div className="flex flex-wrap gap-2 border-t border-border px-5 py-3">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-border p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything — in English or Kiswahili"
              className="h-12 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={loading}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground hover:opacity-95 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>

        {/* Side panel */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="font-display text-base font-bold">Trustworthy by design</h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Every answer cites its sources and confidence. The advisor never invents prices,
              regulations, or buyer commitments.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-primary-soft p-5">
            <h3 className="font-display text-base font-bold text-primary">Today's focus</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="rounded-xl bg-background px-3 py-2 text-foreground">
                Review flagged pesticide
              </li>
              <li className="rounded-xl bg-background px-3 py-2 text-foreground">
                Confirm May 20 truck
              </li>
              <li className="rounded-xl bg-background px-3 py-2 text-foreground">
                Top-dress maize before rain
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
