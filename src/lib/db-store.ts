import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import { runCypher } from "./neo4j";

// --- Types ---
export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  email: string;
  language: string;
  farmName: string;
  farmLocation: string;
  cropType: string;
  targetMarkets: string[];
  walletBalance: number;
  profileStatus: string;
}

export interface ComplianceFlag {
  id: string;
  title: string;
  severity: "high" | "medium" | "low";
  description: string;
  market: string;
  detectedAt: string;
}

export interface DashboardStats {
  readinessScore: number;
  complianceFlags: number;
  activeListings: number;
  walletBalance: number;
}

export interface ScannerResult {
  scanId: string;
  userId?: string;
  productName: string;
  market: string;
  status: "safe" | "caution" | "risk";
  flaggedSubstances: string[];
  confidence: number;
  explanation: string;
  alternatives: Array<{ t: string; desc: string; price: string }>;
  scannedAt: string;
}

export interface InsuranceProduct {
  productId: string;
  title: string;
  description: string;
  startingPremium: string;
  coverageAmount: string;
  benefits: string[];
  recommended: boolean;
}

export interface MarketplaceItem {
  itemId: string;
  title: string;
  category: string;
  description: string;
  price: string;
  rating: number;
  location: string;
  availability: string;
  partnerName: string;
  bookingUrl?: string;
}

export interface Booking {
  bookingId: string;
  userId: string;
  itemId: string;
  itemTitle: string;
  price: string;
  date: string;
  status: "pending" | "confirmed" | "completed";
  createdAt: string;
}

export interface RoadmapStep {
  stepId: string;
  title: string;
  description: string;
  status: "done" | "current" | "todo";
  order: number;
  detail: string;
  nextAction?: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: "pending" | "done";
  category: string;
  dueDate: string;
}

export interface WeatherSnapshot {
  location: string;
  temperature: number;
  humidity: number;
  wind: number;
  summary: string;
  updatedAt: string;
}

export interface AssistantMessage {
  messageId: string;
  userId: string;
  from: "user" | "ai";
  text: string;
  sources: Array<{ title: string; link?: string }>;
  confidence: number;
  createdAt: string;
}

// --- Baseline Seed/Static Data ---

export const SEEDED_LOCALES = {
  en: {
    name: "English",
    welcome: "Welcome to ExportPath AI",
  },
  sw: {
    name: "Kiswahili",
    welcome: "Karibu kwenye ExportPath AI",
  },
};

export const SEEDED_HOME_METRICS = {
  farmersGuided: 12450,
  complianceAccuracy: 98.4,
  exportMarkets: 7,
};

export const SEEDED_COMPLIANCE_FLAGS: ComplianceFlag[] = [
  {
    id: "flag-1",
    title: "Pesticide not approved for EU",
    severity: "high",
    description:
      "Chlorpyrifos detected on scanned label. Banned for food crops in the EU since 2020.",
    market: "EU",
    detectedAt: "2026-06-22T10:00:00Z",
  },
  {
    id: "flag-2",
    title: "Heavy rain alert in Kisii County",
    severity: "medium",
    description:
      "Heavy downpours forecasted in 2 days. High risk of moisture damage to harvest crops.",
    market: "All",
    detectedAt: "2026-06-24T14:00:00Z",
  },
  {
    id: "flag-3",
    title: "Phytosanitary certificate renewal reminder",
    severity: "low",
    description: "KEPHIS phytosanitary cert expiring in 28 days.",
    market: "All",
    detectedAt: "2026-06-25T08:00:00Z",
  },
];

export const SEEDED_INSURANCE_PRODUCTS: InsuranceProduct[] = [
  {
    productId: "ins-1",
    title: "Multi-Peril Crop Insurance",
    description:
      "Protects against yield losses due to drought, excess rainfall, pests, or disease outbreaks.",
    startingPremium: "From 3.5% of crop value",
    coverageAmount: "Up to KES 350,000 per acre",
    benefits: ["Weather index trigger", "Direct mobile payouts", "Loss assessment within 48h"],
    recommended: true,
  },
  {
    productId: "ins-2",
    title: "Transit & Logistics Cover",
    description:
      "Covers damage, theft, or spoilage of agricultural cargo during transport from farm to warehouse.",
    startingPremium: "KES 1,400 per shipment trip",
    coverageAmount: "Up to KES 500,000 per cargo lot",
    benefits: [
      "Refrigeration failure coverage",
      "Real-time trip tracking integration",
      "All-risk cover",
    ],
    recommended: false,
  },
  {
    productId: "ins-3",
    title: "Export Quarantine Shield",
    description:
      "Specialized protection for losses incurred due to market rejection at the destination port.",
    startingPremium: "KES 5,800/export container",
    coverageAmount: "Up to KES 2,500,000 limit",
    benefits: [
      "Sanitary & phytosanitary cover",
      "Customs clearance delays",
      "Legal support fees included",
    ],
    recommended: false,
  },
];

export const SEEDED_INSURANCE_TRUST = {
  payoutTime: "4.2 days",
  approvalRate: "97.8%",
  farmerCoverage: "8.4k+ acres",
};

export const SEEDED_MARKETPLACE_CATEGORIES = [
  { id: "tractors", title: "Tractors", count: 24 },
  { id: "harvesting", title: "Harvesting services", count: 18 },
  { id: "refrigerated", title: "Refrigerated trucks", count: 12 },
  { id: "storage", title: "Cold Storage", count: 9 },
];

export const SEEDED_MARKETPLACE_ITEMS: MarketplaceItem[] = [
  {
    itemId: "item-1",
    title: "John Deere 5050D Utility Tractor",
    category: "tractors",
    description:
      "Versatile 50HP tractor suitable for primary tillage, planting, and heavy farm haulage.",
    price: "KES 2,800/day",
    rating: 4.9,
    location: "Kisii · 4 km away",
    availability: "Available tomorrow",
    partnerName: "Kisii Agrotech Solutions",
  },
  {
    itemId: "item-2",
    title: "Combine Harvester Rental Service",
    category: "harvesting",
    description:
      "Modern high-throughput harvester service. Includes certified operator and fuel allowance.",
    price: "KES 1,200/acre",
    rating: 4.8,
    location: "Nyamira · 12 km away",
    availability: "Bookings open for Friday",
    partnerName: "AcreGain Contractors",
  },
  {
    itemId: "item-3",
    title: "SafeMove Cold-Chain Transport 5T",
    category: "refrigerated",
    description:
      "Insulated 5-tonne truck supporting cargo temperatures between -2°C and 8°C. GPS-tracked.",
    price: "KES 14,500/trip",
    rating: 4.7,
    location: "Kisii to Nairobi Route",
    availability: "Available on May 20",
    partnerName: "SafeMove Cold Logis",
  },
  {
    itemId: "item-4",
    title: "AgriStore Solar Cold Storage",
    category: "storage",
    description:
      "20m³ modular cold storage unit with 24h solar battery backup. Located at Kisii market hub.",
    price: "KES 600/day",
    rating: 4.6,
    location: "Kisumu Central Hub",
    availability: "3 units remaining",
    partnerName: "AgriStore Cooperative",
  },
  {
    itemId: "item-5",
    title: "Massey Ferguson 375 Tractor",
    category: "tractors",
    description:
      "Heavy-duty 75HP tractor ideal for large field operations, land clearing, and subsoiling.",
    price: "KES 3,400/day",
    rating: 4.8,
    location: "Kisii County · 6 km away",
    availability: "Immediate booking",
    partnerName: "Hillside Equipment Hire",
  },
  {
    itemId: "item-6",
    title: "Reefer Trailer 10T Cargo Truck",
    category: "refrigerated",
    description: "Long-haul refrigerated transporter. Fitted with real-time temperature telemetry.",
    price: "KES 28,000/trip",
    rating: 4.9,
    location: "Mombasa Export Route",
    availability: "Call for scheduled runs",
    partnerName: "Mombasa Port Logistics Ltd",
  },
];

export const SEEDED_ROADMAP_STEPS: RoadmapStep[] = [
  {
    stepId: "step-1",
    title: "Farm & Soil Registration",
    description: "Register crop yields and test soil quality against chemical MRL thresholds.",
    status: "done",
    order: 1,
    detail: "Submit certificates of crop variety clearance and soil toxicity results.",
    nextAction: "View registered credentials",
  },
  {
    stepId: "step-2",
    title: "Input Compliance Safety Check",
    description: "Verify that all fertilizers and pesticides meet recipient market safety bans.",
    status: "current",
    order: 2,
    detail:
      "Ensure no residues of banned chemicals (e.g. Chlorpyrifos, Dimethoate) remain in soil.",
    nextAction: "Scan active inputs on fertilizer container",
  },
  {
    stepId: "step-3",
    title: "GlobalG.A.P. Certification",
    description: "Complete formal application and pass physical inspection protocols.",
    status: "todo",
    order: 3,
    detail:
      "A recognized global standard for Good Agricultural Practices ensuring safety and health.",
    nextAction: "Apply for standard certification audit",
  },
  {
    stepId: "step-4",
    title: "Cold Chain Logistics Booking",
    description: "Arrange refrigerated truck pickup and warehouse staging at port.",
    status: "todo",
    order: 4,
    detail: "Refrigerated transport prevents early ripening and mold infestation during travel.",
    nextAction: "Book a refrigerated vehicle from marketplace",
  },
  {
    stepId: "step-5",
    title: "Phytosanitary Clearance",
    description: "Obtain official export health certificate from KEPHIS inspection agency.",
    status: "todo",
    order: 5,
    detail: "Final certificate proving agricultural cargo is pest-free and fits trade criteria.",
    nextAction: "Upload phytosanitary documents",
  },
];

export const SEEDED_TASKS: Task[] = [
  {
    id: "task-1",
    userId: "guest",
    title: "Upload soil report",
    description: "Submit latest toxicity and pH soil profile from accredited lab.",
    status: "done",
    category: "Compliance",
    dueDate: "2026-06-20",
  },
  {
    id: "task-2",
    userId: "guest",
    title: "Replace flagged pesticide",
    description: "Purchase approved alternative safe-organic insecticide for maize.",
    status: "pending",
    category: "Compliance",
    dueDate: "2026-06-27",
  },
  {
    id: "task-3",
    userId: "guest",
    title: "Confirm truck logistics",
    description: "Provide SafeMove logistics with precise pickup address and contact info.",
    status: "pending",
    category: "Logistics",
    dueDate: "2026-05-15",
  },
  {
    id: "task-4",
    userId: "guest",
    title: "Schedule Kephis audit",
    description: "Initiate booking for official farm sanitation verification inspection.",
    status: "pending",
    category: "Certification",
    dueDate: "2026-06-30",
  },
];

export const SEEDED_ASSISTANT_SUGGESTIONS = [
  "Which pesticides are banned in the EU for maize crops?",
  "How long does the KEPHIS phytosanitary audit take?",
  "What is the current premium for cargo transit insurance?",
  "Recommend approved organic alternatives for stemborer control.",
];

export const SEEDED_ASSISTANT_SOURCES = [
  {
    title: "European Commission Pesticides Database",
    link: "https://ec.europa.eu/food/plants/pesticides/eu-pesticides-database_en",
  },
  {
    title: "KEPHIS Plant Export Inspection Guidelines",
    link: "https://www.kephis.go.ke/index.php/import-export/export-requirements",
  },
  {
    title: "GlobalG.A.P. General Regulations V6",
    link: "https://www.globalgap.org/uk-en/for-producers/globalg.a.p./",
  },
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: "guest",
  name: "John Kamau",
  initials: "JK",
  email: "john.kamau@greenfarm.org",
  language: "en",
  farmName: "Green Horizon Farm",
  farmLocation: "Kisii County",
  cropType: "Maize",
  targetMarkets: ["EU", "Japan"],
  walletBalance: 8250,
  profileStatus: "active",
};

// --- Storage & Helper Functions ---

/**
 * Returns user profile, loading from Firestore if a custom userId is provided,
 * otherwise falling back to standard seeded defaults.
 */
export async function getUserProfile(userId: string): Promise<UserProfile> {
  if (!userId || userId === "guest") {
    return DEFAULT_USER_PROFILE;
  }

  try {
    const userDocRef = doc(db, "users", userId);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      const data = userDocSnap.data();
      return {
        id: userId,
        name: data.displayName || DEFAULT_USER_PROFILE.name,
        initials: data.displayName
          ? data.displayName
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
          : DEFAULT_USER_PROFILE.initials,
        email: data.email || DEFAULT_USER_PROFILE.email,
        language: data.language || DEFAULT_USER_PROFILE.language,
        farmName: data.farmName || DEFAULT_USER_PROFILE.farmName,
        farmLocation: data.farmLocation || DEFAULT_USER_PROFILE.farmLocation,
        cropType: data.cropType || DEFAULT_USER_PROFILE.cropType,
        targetMarkets: data.targetMarkets || DEFAULT_USER_PROFILE.targetMarkets,
        walletBalance:
          data.walletBalance !== undefined
            ? data.walletBalance
            : DEFAULT_USER_PROFILE.walletBalance,
        profileStatus: data.profileStatus || DEFAULT_USER_PROFILE.profileStatus,
      };
    } else {
      // Document does not exist, initialize with default profile
      const newProfile = { ...DEFAULT_USER_PROFILE, id: userId };
      await setDoc(userDocRef, newProfile);
      return newProfile;
    }
  } catch (error) {
    console.error("Failed to load user profile from Firestore:", error);
    return { ...DEFAULT_USER_PROFILE, id: userId };
  }
}

/**
 * Updates user profile details in Firestore.
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>,
): Promise<UserProfile> {
  const current = await getUserProfile(userId);
  const updated = { ...current, ...updates };

  if (userId && userId !== "guest") {
    try {
      const userDocRef = doc(db, "users", userId);
      await setDoc(userDocRef, updated, { merge: true });
    } catch (error) {
      console.error("Failed to update user profile in Firestore:", error);
    }
  }

  // Gracefully attempt Neo4j sync if credentials are available
  try {
    await runCypher(
      `MERGE (u:User {id: $id}) 
       SET u.name = $name, u.email = $email, u.language = $language
       MERGE (f:Farm {ownerId: $id})
       SET f.name = $farmName, f.location = $farmLocation, f.crop = $cropType
       MERGE (u)-[:OWNS]->(f)`,
      {
        id: userId,
        name: updated.name,
        email: updated.email,
        language: updated.language,
        farmName: updated.farmName,
        farmLocation: updated.farmLocation,
        cropType: updated.cropType,
      },
    );
  } catch (_) {
    // Graceful ignore when Neo4j is not connected
  }

  return updated;
}

/**
 * Fetches bookings for a user from Firestore and Neo4j (with fallbacks).
 */
export async function getBookings(userId: string): Promise<Booking[]> {
  const key = userId || "guest";
  const firestoreBookings: Booking[] = [];

  // 1. Try Firestore first
  try {
    const q = query(collection(db, "bookings"), where("userId", "==", key));
    const snapshot = await getDocs(q);
    snapshot.forEach((docSnap) => {
      firestoreBookings.push({ bookingId: docSnap.id, ...docSnap.data() } as Booking);
    });
  } catch (error) {
    console.warn("Firestore bookings fetch warning:", error);
  }

  // 2. Try Neo4j
  if (process.env.NEO4J_URI) {
    try {
      const records = await runCypher<{
        bookingId: string;
        date: string;
        status: string;
        createdAt: string;
        itemId: string;
        itemTitle: string;
        price: string;
      }>(
        `MATCH (u:User {id: $userId})-[:HAS_BOOKING]->(b:Booking)-[:FOR]->(e:Equipment)
         RETURN b.id AS bookingId, b.date AS date, b.status AS status, b.createdAt AS createdAt,
                e.id AS itemId, e.title AS itemTitle, e.price AS price`,
        { userId: key },
      );
      if (records.length > 0) {
        // Merge records with firestoreBookings (avoiding duplicates by bookingId)
        const bookingsMap = new Map<string, Booking>();
        firestoreBookings.forEach((b) => bookingsMap.set(b.bookingId, b));
        records.forEach((r) => {
          if (!bookingsMap.has(r.bookingId)) {
            bookingsMap.set(r.bookingId, {
              bookingId: r.bookingId,
              userId: key,
              itemId: r.itemId,
              itemTitle: r.itemTitle,
              price: r.price,
              date: r.date,
              status: (r.status as "pending" | "confirmed" | "completed") || "pending",
              createdAt: r.createdAt || new Date().toISOString(),
            });
          }
        });
        return Array.from(bookingsMap.values());
      }
    } catch (error) {
      console.warn("Neo4j bookings fetch failed:", error);
    }
  }

  if (firestoreBookings.length > 0) {
    return firestoreBookings;
  }

  // Return static initial bookings if both Firestore and Neo4j are empty
  return [
    {
      bookingId: "book-1",
      userId: key,
      itemId: "item-3",
      itemTitle: "SafeMove Cold-Chain Transport 5T",
      price: "KES 14,500/trip",
      date: "May 20",
      status: "pending",
      createdAt: new Date().toISOString(),
    },
  ];
}

/**
 * Books an item from the marketplace. Saves to Firestore.
 */
export async function addBooking(userId: string, itemId: string, date: string): Promise<Booking> {
  const item =
    SEEDED_MARKETPLACE_ITEMS.find((it) => it.itemId === itemId) || SEEDED_MARKETPLACE_ITEMS[0];
  const newBooking: Omit<Booking, "bookingId"> = {
    userId: userId || "guest",
    itemId: item.itemId,
    itemTitle: item.title,
    price: item.price,
    date: date,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  let bookingId = `book-${Date.now()}`;
  try {
    const docRef = await addDoc(collection(db, "bookings"), newBooking);
    bookingId = docRef.id;
  } catch (error) {
    console.error("Failed to persist booking in Firestore:", error);
  }

  // Neo4j Sync
  try {
    await runCypher(
      `MERGE (u:User {id: $userId})
       MERGE (e:Equipment {id: $itemId})
       CREATE (b:Booking {id: $bookingId, date: $date, status: 'pending', createdAt: $createdAt})
       CREATE (u)-[:HAS_BOOKING]->(b)
       CREATE (b)-[:FOR]->(e)`,
      {
        userId: userId || "guest",
        itemId: item.itemId,
        bookingId: bookingId,
        date: date,
        createdAt: newBooking.createdAt,
      },
    );
  } catch (_) {
    /* ignore */
  }

  return { bookingId, ...newBooking };
}

/**
 * Returns tasks list, syncing completions to Firestore.
 */
export async function getTasks(userId: string): Promise<Task[]> {
  const key = userId || "guest";
  try {
    const q = query(collection(db, "tasks"), where("userId", "==", key));
    const snapshot = await getDocs(q);
    const taskList: Task[] = [];
    snapshot.forEach((docSnap) => {
      taskList.push({ id: docSnap.id, ...docSnap.data() } as Task);
    });

    if (taskList.length > 0) {
      return taskList;
    }
  } catch (error) {
    console.warn("Firestore tasks fetch warning (falling back):", error);
  }

  return SEEDED_TASKS.map((t) => ({ ...t, userId: key }));
}

/**
 * Completes a task. Saves state in Firestore.
 */
export async function completeTask(
  userId: string,
  taskId: string,
  completed: boolean,
): Promise<Task> {
  const key = userId || "guest";
  const tasks = await getTasks(key);
  const found = tasks.find((t) => t.id === taskId);
  if (!found) {
    throw new Error("Task not found");
  }

  const updatedStatus = completed ? ("done" as const) : ("pending" as const);
  const updatedTask = { ...found, status: updatedStatus };

  try {
    // Find task document or write it
    const q = query(collection(db, "tasks"), where("userId", "==", key));
    const snapshot = await getDocs(q);
    let docRef = null;
    snapshot.forEach((docSnap) => {
      if (docSnap.id === taskId || docSnap.data().title === found.title) {
        docRef = docSnap.ref;
      }
    });

    if (docRef) {
      await updateDoc(docRef, { status: updatedStatus });
    } else {
      await addDoc(collection(db, "tasks"), updatedTask);
    }
  } catch (error) {
    console.error("Failed to update task in Firestore:", error);
  }

  // Neo4j Sync
  try {
    await runCypher(
      `MERGE (u:User {id: $userId})
       MERGE (t:Task {id: $taskId})
       SET t.status = $status`,
      { userId: key, taskId: taskId, status: updatedStatus },
    );
  } catch (_) {
    /* ignore */
  }

  return updatedTask;
}

interface Neo4jInteger {
  toNumber: () => number;
}

function isNeo4jInteger(val: unknown): val is Neo4jInteger {
  return (
    typeof val === "object" &&
    val !== null &&
    "toNumber" in val &&
    typeof (val as { toNumber: unknown }).toNumber === "function"
  );
}

/**
 * Returns roadmap steps, syncing completions to Firestore and Neo4j.
 */
export async function getRoadmapSteps(userId: string): Promise<RoadmapStep[]> {
  const key = userId || "guest";

  // 1. Try to load progress from Firestore (roadmap_progress)
  const firestoreProgress: Record<string, "done" | "current" | "todo"> = {};
  try {
    const q = query(collection(db, "roadmap_progress"), where("userId", "==", key));
    const snapshot = await getDocs(q);
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data && data.stepId) {
        firestoreProgress[data.stepId] = data.status;
      }
    });
  } catch (error) {
    console.warn("Firestore roadmap progress fetch warning:", error);
  }

  // 2. Try to load steps from Neo4j (if Neo4j is configured)
  if (process.env.NEO4J_URI) {
    try {
      const records = await runCypher<{
        id: string;
        title: string;
        order: unknown;
        description: string;
        status: string;
      }>(
        `MATCH (s:RoadmapStep)
         RETURN s.id AS id, s.title AS title, s.order AS order, s.description AS description, s.status AS status
         ORDER BY s.order`,
      );

      if (records.length > 0) {
        return records.map((r) => {
          let orderNum = 1;
          if (r.order) {
            if (typeof r.order === "number") {
              orderNum = r.order;
            } else if (isNeo4jInteger(r.order)) {
              orderNum = r.order.toNumber();
            } else {
              orderNum = parseInt(String(r.order), 10) || 1;
            }
          }
          const stepId = r.id;
          // Firestore state overrides Neo4j node-level state to support user-specific session progress
          const status =
            firestoreProgress[stepId] || (r.status as "done" | "current" | "todo") || "todo";
          return {
            stepId,
            title: r.title,
            order: orderNum,
            description: r.description,
            status,
          };
        });
      }
    } catch (error) {
      console.warn("Neo4j roadmap steps query failed, falling back:", error);
    }
  }

  // 3. Fallback to SEEDED_ROADMAP_STEPS, applying Firestore override if present
  return SEEDED_ROADMAP_STEPS.map((step) => {
    const status = firestoreProgress[step.stepId] || step.status;
    return { ...step, status };
  });
}

/**
 * Updates progress status of a roadmap step. Saves to Firestore.
 */
export async function updateRoadmapStep(
  userId: string,
  stepId: string,
  status: "done" | "current" | "todo",
): Promise<RoadmapStep[]> {
  const key = userId || "guest";
  const currentSteps = await getRoadmapSteps(key);
  const updated = currentSteps.map((step) => {
    if (step.stepId === stepId) {
      return { ...step, status };
    }
    return step;
  });

  try {
    // Write full steps back to Firestore to track progression
    const userDocRef = doc(db, "roadmap_progress", `${key}_${stepId}`);
    const matched = updated.find((s) => s.stepId === stepId);
    if (matched) {
      await setDoc(userDocRef, { ...matched, userId: key });
    }
  } catch (error) {
    console.error("Failed to update roadmap in Firestore:", error);
  }

  // Neo4j Sync
  try {
    await runCypher(
      `MERGE (f:Farm {ownerId: $userId})
       MERGE (s:RoadmapStep {id: $stepId})
       SET s.status = $status
       MERGE (f)-[:HAS_STEP]->(s)`,
      { userId: key, stepId: stepId, status: status },
    );
  } catch (_) {
    /* ignore */
  }

  return updated;
}

/**
 * Retrieves chemical scanner alternatives.
 */
export function getAlternatives(substance: string, market: string) {
  const defaults = [
    {
      t: "Pyrethrum Organic Spray",
      desc: "Natural flower extract. Safe and fully approved in EU and US.",
      price: "KES 1,200 / L",
    },
    {
      t: "Neem Oil Extract",
      desc: "Broad-spectrum organic insecticide. Zero chemical residue limits.",
      price: "KES 850 / L",
    },
    {
      t: "Bacillus thuringiensis (Bt)",
      desc: "Biological safe control for stemborer. Approved for export.",
      price: "KES 1,500 / pack",
    },
  ];
  return defaults;
}

/**
 * Stores scanned compliance results in Firestore history and Neo4j.
 */
export async function saveScanResult(
  userId: string,
  result: Omit<ScannerResult, "scanId" | "scannedAt">,
): Promise<ScannerResult> {
  const scanId = `scan-${Date.now()}`;
  const fullResult: ScannerResult = {
    scanId,
    userId: userId || "guest",
    ...result,
    scannedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, "scan_results", scanId), fullResult);
  } catch (error) {
    console.error("Failed to write scan result to Firestore:", error);
  }

  // Neo4j Sync
  try {
    await runCypher(
      `MERGE (u:User {id: $userId})
       CREATE (sr:ScanResult {
         id: $scanId,
         productName: $productName,
         market: $market,
         status: $status,
         confidence: $confidence,
         scannedAt: $scannedAt,
         explanation: $explanation,
         flaggedSubstances: $flaggedSubstances,
         alternativesJson: $alternativesJson
       })
       CREATE (u)-[:RECORDED_SCAN]->(sr)`,
      {
        userId: userId || "guest",
        scanId,
        productName: result.productName,
        market: result.market,
        status: result.status,
        confidence: result.confidence,
        scannedAt: fullResult.scannedAt,
        explanation: result.explanation || "",
        flaggedSubstances: result.flaggedSubstances || [],
        alternativesJson: JSON.stringify(result.alternatives || []),
      },
    );
  } catch (_) {
    /* ignore */
  }

  return fullResult;
}

/**
 * Retrieves scanned results history from Firestore and Neo4j.
 */
export async function getScanResults(userId: string): Promise<ScannerResult[]> {
  const key = userId || "guest";
  const firestoreScans: ScannerResult[] = [];

  // 1. Fetch from Firestore
  try {
    const q = query(collection(db, "scan_results"), where("userId", "==", key));
    const snapshot = await getDocs(q);
    snapshot.forEach((docSnap) => {
      firestoreScans.push(docSnap.data() as ScannerResult);
    });
  } catch (error) {
    console.warn("Firestore scan results warning:", error);
  }

  // 2. Fetch from Neo4j
  if (process.env.NEO4J_URI) {
    try {
      const records = await runCypher<{
        scanId: string;
        productName: string;
        market: string;
        status: string;
        confidence: unknown;
        scannedAt: string;
        explanation: string;
        flaggedSubstances: string[];
        alternativesJson: string;
      }>(
        `MATCH (u:User {id: $userId})-[:RECORDED_SCAN]->(sr:ScanResult)
         RETURN sr.id AS scanId, sr.productName AS productName, sr.market AS market,
                sr.status AS status, sr.confidence AS confidence, sr.scannedAt AS scannedAt,
                sr.explanation AS explanation, sr.flaggedSubstances AS flaggedSubstances,
                sr.alternativesJson AS alternativesJson
         ORDER BY sr.scannedAt DESC`,
        { userId: key },
      );

      if (records.length > 0) {
        const scansMap = new Map<string, ScannerResult>();
        firestoreScans.forEach((s) => scansMap.set(s.scanId, s));

        records.forEach((r) => {
          if (!scansMap.has(r.scanId)) {
            let alts = getAlternatives(r.flaggedSubstances?.[0] || "", r.market);
            if (r.alternativesJson) {
              try {
                alts = JSON.parse(r.alternativesJson);
              } catch (_) {
                // ignore
              }
            }
            scansMap.set(r.scanId, {
              scanId: r.scanId,
              userId: key,
              productName: r.productName,
              market: r.market,
              status: (r.status as "safe" | "caution" | "risk") || "safe",
              confidence: typeof r.confidence === "number" ? r.confidence : 0.95,
              scannedAt: r.scannedAt,
              explanation: r.explanation || "Safety audit completed.",
              flaggedSubstances: r.flaggedSubstances || [],
              alternatives: alts,
            });
          }
        });
        return Array.from(scansMap.values()).sort((a, b) => b.scannedAt.localeCompare(a.scannedAt));
      }
    } catch (error) {
      console.warn("Neo4j scan results fetch failed:", error);
    }
  }

  if (firestoreScans.length > 0) {
    return firestoreScans.sort((a, b) => b.scannedAt.localeCompare(a.scannedAt));
  }

  // Fallback default scans
  return [
    {
      scanId: "scan-prev-1",
      userId: key,
      productName: "Tox-Ban 480EC",
      market: "EU market",
      status: "risk",
      flaggedSubstances: ["Chlorpyrifos"],
      confidence: 0.96,
      explanation:
        "Active ingredient Chlorpyrifos banned for food crops in the European Union since early 2020.",
      alternatives: getAlternatives("Chlorpyrifos", "EU"),
      scannedAt: "2026-06-22T10:00:00Z",
    },
  ];
}

/**
 * Retrieves home page metrics dynamically using Neo4j if available.
 */
export async function getHomeMetrics(): Promise<{
  farmersGuided: number;
  complianceAccuracy: number;
  exportMarkets: number;
}> {
  let farmersGuided = SEEDED_HOME_METRICS.farmersGuided;
  let exportMarkets = SEEDED_HOME_METRICS.exportMarkets;

  if (process.env.NEO4J_URI) {
    try {
      const uCount = await runCypher<{ count: unknown }>("MATCH (u:User) RETURN count(u) as count");
      const mCount = await runCypher<{ count: unknown }>(
        "MATCH (m:Market) RETURN count(m) as count",
      );

      const userCount = uCount[0]?.count;
      const marketCount = mCount[0]?.count;

      let extraUsers = 0;
      if (userCount) {
        if (typeof userCount === "number") {
          extraUsers = userCount;
        } else if (isNeo4jInteger(userCount)) {
          extraUsers = userCount.toNumber();
        } else {
          extraUsers = parseInt(String(userCount), 10) || 0;
        }
      }

      let extraMarkets = 0;
      if (marketCount) {
        if (typeof marketCount === "number") {
          extraMarkets = marketCount;
        } else if (isNeo4jInteger(marketCount)) {
          extraMarkets = marketCount.toNumber();
        } else {
          extraMarkets = parseInt(String(marketCount), 10) || 0;
        }
      }

      farmersGuided = SEEDED_HOME_METRICS.farmersGuided + extraUsers;
      if (extraMarkets > 0) {
        exportMarkets = extraMarkets;
      }
    } catch (_) {
      // ignore
    }
  }

  return {
    farmersGuided,
    complianceAccuracy: SEEDED_HOME_METRICS.complianceAccuracy,
    exportMarkets,
  };
}

/**
 * Retrieves marketplace items dynamically from Neo4j (merging with details from SEEDED_MARKETPLACE_ITEMS).
 */
export async function getMarketplaceItems(): Promise<MarketplaceItem[]> {
  if (process.env.NEO4J_URI) {
    try {
      const records = await runCypher<{
        itemId: string;
        title: string;
        category: string;
        price: string;
        partnerName: string;
        location: string;
      }>(
        `MATCH (s:Supplier)-[:OFFERS]->(e:Equipment)
         RETURN e.id AS itemId, e.title AS title, e.category AS category,
                e.price AS price, s.name AS partnerName, s.location AS location`,
      );

      if (records.length > 0) {
        return records.map((r) => {
          const seeded = SEEDED_MARKETPLACE_ITEMS.find((it) => it.itemId === r.itemId);
          return {
            itemId: r.itemId,
            title: r.title || seeded?.title || "Agricultural Equipment",
            category: r.category || seeded?.category || "general",
            description:
              seeded?.description || "Phytosanitary-compliant logistics asset synced with Neo4j.",
            price: r.price || seeded?.price || "Contact Supplier",
            rating: seeded?.rating || 4.8,
            location: r.location || seeded?.location || "Nairobi Hub",
            availability: seeded?.availability || "Immediate booking",
            partnerName: r.partnerName || seeded?.partnerName || "Verified Supplier",
          };
        });
      }
    } catch (e) {
      console.warn("Neo4j marketplace items fetch failed, falling back:", e);
    }
  }
  return SEEDED_MARKETPLACE_ITEMS;
}
