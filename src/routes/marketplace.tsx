/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  Tractor,
  Wheat,
  Truck,
  Warehouse,
  Star,
  MapPin,
  Filter,
  Search,
  CheckCircle2,
  Calendar,
  X,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Equipment Marketplace · ExportPath AI" },
      {
        name: "description",
        content:
          "Book tractors, harvesting services, refrigerated trucks, and storage from vetted partners.",
      },
    ],
  }),
  component: Marketplace,
});

const cats = [
  { i: Tractor, t: "Tractors", tag: "Tractor", n: 24 },
  { i: Wheat, t: "Harvesting", tag: "Harvesting", n: 18 },
  { i: Truck, t: "Refrigerated trucks", tag: "Refrigerated", n: 12 },
  { i: Warehouse, t: "Storage", tag: "Storage", n: 9 },
];

const items = [
  {
    id: "m-1",
    t: "John Deere 5050D",
    c: "Tractor · 50HP",
    p: "KES 2,800/day",
    rate: 2800,
    unit: "day",
    r: 4.9,
    loc: "Kisii · 4 km",
    tag: "Tractor",
  },
  {
    id: "m-2",
    t: "Combine harvester service",
    c: "Includes operator & fuel",
    p: "KES 1,200/acre",
    rate: 1200,
    unit: "acre",
    r: 4.8,
    loc: "Nyamira · 12 km",
    tag: "Harvesting",
  },
  {
    id: "m-3",
    t: "SafeMove cold truck 5T",
    c: "−2°C to 8°C · 5 tonnes",
    p: "KES 14,500/trip",
    rate: 14500,
    unit: "trip",
    r: 4.7,
    loc: "Nairobi route",
    tag: "Refrigerated",
  },
  {
    id: "m-4",
    t: "AgriStore cold room",
    c: "20m³ · solar-backed cooling",
    p: "KES 600/day",
    rate: 600,
    unit: "day",
    r: 4.6,
    loc: "Kisumu · 38 km",
    tag: "Storage",
  },
  {
    id: "m-5",
    t: "Massey Ferguson 375",
    c: "Tractor · 75HP heavy duty",
    p: "KES 3,400/day",
    rate: 3400,
    unit: "day",
    r: 4.8,
    loc: "Kisii · 6 km",
    tag: "Tractor",
  },
  {
    id: "m-6",
    t: "Reefer trailer 10T",
    c: "Long-haul · GPS tracked route",
    p: "KES 28,000/trip",
    rate: 28000,
    unit: "trip",
    r: 4.9,
    loc: "Mombasa route",
    tag: "Refrigerated",
  },
];

function Marketplace() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Booking states
  const [bookingItem, setBookingItem] = useState<any | null>(null);
  const [bookingDuration, setBookingDuration] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const filteredItems = items.filter((it) => {
    const matchesSearch =
      it.t.toLowerCase().includes(search.toLowerCase()) ||
      it.c.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory ? it.tag === selectedCategory : true;
    return matchesSearch && matchesCat;
  });

  const handleCreateBooking = async () => {
    if (!bookingItem) return;
    setBookingLoading(true);
    setBookingSuccess(null);

    const userId = user?.uid || "guest";
    const totalPrice = bookingItem.rate * bookingDuration;

    try {
      const response = await fetch("/api/marketplace/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({
          itemId: bookingItem.id,
          itemName: bookingItem.t,
          category: bookingItem.tag,
          rate: bookingItem.rate,
          unit: bookingItem.unit,
          duration: bookingDuration,
          totalPrice,
          startDate: new Date().toISOString().split("T")[0],
          endDate: new Date(Date.now() + bookingDuration * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
        }),
      });

      const data = await response.json();
      if (data && !data.error) {
        setBookingSuccess(`Booking confirmed! Reference: ${data.bookingId || "BK-948"}`);
        setTimeout(() => {
          setBookingItem(null);
          setBookingSuccess(null);
        }, 3000);
      }
    } catch (err) {
      console.error("Booking error:", err);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Equipment marketplace
          </h1>
          <p className="mt-1 text-muted-foreground">
            Vetted partners. Transparent pricing. Insurance available on every booking.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:max-w-2xl">
        <label className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tractors, trucks, storage…"
            className="h-12 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm shadow-soft outline-none focus:border-primary"
          />
        </label>
        {selectedCategory && (
          <button
            onClick={() => setSelectedCategory(null)}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border border-border bg-muted px-4 text-sm font-semibold text-foreground hover:bg-card"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cats.map((c) => {
          const isSelected = selectedCategory === c.tag;
          return (
            <button
              key={c.t}
              onClick={() => setSelectedCategory(isSelected ? null : c.tag)}
              className={
                "flex flex-col items-start gap-3 rounded-2xl border p-4 text-left shadow-soft transition-all " +
                (isSelected
                  ? "border-primary bg-primary-soft/40"
                  : "border-border bg-card hover:border-primary/40")
              }
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                <c.i className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">{c.t}</p>
                <p className="text-xs text-muted-foreground">{c.n} available</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Items */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((it) => (
          <article
            key={it.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
          >
            <div
              className="h-36 w-full relative"
              style={{
                background:
                  "linear-gradient(135deg, color-mix(in oklab, var(--primary) 20%, white), color-mix(in oklab, var(--accent) 60%, white))",
              }}
            >
              <div className="absolute top-3 left-3">
                <span className="rounded-full bg-background/90 backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold text-primary shadow-soft">
                  {it.tag}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-background/90 backdrop-blur px-2 py-0.5 rounded-full shadow-soft">
                  <Star className="h-3.5 w-3.5 fill-warning text-warning" /> {it.r}
                </span>
              </div>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-lg font-bold">{it.t}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{it.c}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> {it.loc}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <p className="font-display text-base font-bold text-foreground">{it.p}</p>
                <button
                  onClick={() => {
                    setBookingItem(it);
                    setBookingDuration(1);
                    setBookingSuccess(null);
                  }}
                  className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-95"
                >
                  Book now
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Booking Checkout Dialog Modal */}
      {bookingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-card relative animate-in fade-in-50 zoom-in-95">
            <button
              onClick={() => setBookingItem(null)}
              className="absolute right-4 top-4 p-1 rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-xl font-bold">Book Equipment</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Confirm your service arrangement below
            </p>

            <div className="mt-4 p-4 rounded-xl bg-primary-soft/40 border border-primary/10">
              <p className="font-semibold text-foreground text-base">{bookingItem.t}</p>
              <p className="text-xs text-muted-foreground">{bookingItem.c}</p>
              <p className="text-sm font-semibold text-primary mt-2">Rate: {bookingItem.p}</p>
            </div>

            {bookingSuccess ? (
              <div className="mt-6 text-center py-4 bg-success/15 border border-success/20 rounded-xl">
                <CheckCircle2 className="h-10 w-10 text-success mx-auto" />
                <p className="font-bold text-success mt-2">Booking Success!</p>
                <p className="text-xs text-muted-foreground px-4 mt-1">{bookingSuccess}</p>
              </div>
            ) : (
              <>
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                      Booking duration ({bookingItem.unit}s)
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={bookingDuration}
                        onChange={(e) =>
                          setBookingDuration(Math.max(1, parseInt(e.target.value) || 1))
                        }
                        className="h-11 w-20 text-center rounded-lg border border-border bg-background outline-none font-bold"
                      />
                      <span className="text-sm text-muted-foreground font-semibold">
                        {bookingItem.unit === "trip"
                          ? "trip(s)"
                          : bookingItem.unit === "acre"
                            ? "acre(s)"
                            : "day(s)"}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total estimation</span>
                    <span className="font-display text-lg font-bold text-foreground">
                      KES {(bookingItem.rate * bookingDuration).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => setBookingItem(null)}
                    className="flex-1 h-11 rounded-full border border-border text-sm font-semibold hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateBooking}
                    disabled={bookingLoading}
                    className="flex-1 h-11 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-soft hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {bookingLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm Booking
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
