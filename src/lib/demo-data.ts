/*
 * HIMRAKSHA central demo data.
 * All mock values for the demo scenario live here so they stay consistent
 * across pages and can be replaced by a real backend later.
 */

export type Hazard = "flash_flood" | "landslide";
export type RiskLevel = "CRITICAL" | "HIGH" | "MODERATE" | "LOW";

export const LAST_UPDATE = "14:20 IST · 6 Sep 2026";
export const REGION = "Himachal Pradesh";
export const DISTRICT = "Kinnaur";

export function levelOf(score: number): RiskLevel {
  if (score >= 75) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 40) return "MODERATE";
  return "LOW";
}

export interface Location {
  id: string;
  name: string;
  kind: "village" | "ward";
  coords: [number, number];
  population: number;
  flood: { score: number; velocity: number };
  landslide: { score: number; velocity: number };
  soilSaturation: number; // % estimated saturation
  slope: number; // degrees
  ksat: number; // mm/hr saturated hydraulic conductivity
  smap: number; // m3/m3 SMAP soil moisture
  rain6h: number; // mm rainfall since last observation
  rain24h: number; // mm antecedent rainfall
  hydro: string; // hydrological indicator
  infrastructure: string[];
  affectedArea: number; // km2
}

export const LOCATIONS: Location[] = [
  {
    id: "ralchham",
    name: "Ralchham",
    kind: "village",
    coords: [31.408, 78.328],
    population: 1180,
    flood: { score: 82, velocity: 12 },
    landslide: { score: 54, velocity: 6 },
    soilSaturation: 87,
    slope: 18,
    ksat: 12.5,
    smap: 0.34,
    rain6h: 46,
    rain24h: 78,
    hydro: "Baspa level +0.9 m in 6 h",
    infrastructure: ["Mobile tower", "Community hall", "Suspension footbridge"],
    affectedArea: 3.4,
  },
  {
    id: "sangla-w3",
    name: "Sangla Ward 3",
    kind: "ward",
    coords: [31.426, 78.275],
    population: 640,
    flood: { score: 73, velocity: 8.3 },
    landslide: { score: 48, velocity: 4 },
    soilSaturation: 81,
    slope: 14,
    ksat: 15,
    smap: 0.33,
    rain6h: 41,
    rain24h: 70,
    hydro: "Baspa level +0.7 m in 6 h",
    infrastructure: ["PHC Sangla", "Sangla bridge", "Helipad ground"],
    affectedArea: 2.1,
  },
  {
    id: "chitkul",
    name: "Chitkul",
    kind: "village",
    coords: [31.348, 78.448],
    population: 480,
    flood: { score: 41, velocity: 3 },
    landslide: { score: 69, velocity: 15 },
    soilSaturation: 74,
    slope: 32,
    ksat: 9,
    smap: 0.31,
    rain6h: 38,
    rain24h: 66,
    hydro: "Spring discharge rising",
    infrastructure: ["Govt school", "ITBP post"],
    affectedArea: 1.8,
  },
  {
    id: "rarang",
    name: "Rarang",
    kind: "village",
    coords: [31.502, 78.282],
    population: 520,
    flood: { score: 58, velocity: 4 },
    landslide: { score: 36, velocity: 1 },
    soilSaturation: 66,
    slope: 12,
    ksat: 16,
    smap: 0.3,
    rain6h: 22,
    rain24h: 45,
    hydro: "Tributary steady",
    infrastructure: ["Rarang bridge", "Primary school"],
    affectedArea: 1.2,
  },
  {
    id: "kannu",
    name: "Kannu",
    kind: "village",
    coords: [31.383, 78.302],
    population: 310,
    flood: { score: 49, velocity: 2 },
    landslide: { score: 31, velocity: 0.8 },
    soilSaturation: 62,
    slope: 16,
    ksat: 14,
    smap: 0.29,
    rain6h: 18,
    rain24h: 39,
    hydro: "Stream level normal",
    infrastructure: ["Footbridge", "Primary school"],
    affectedArea: 0.8,
  },
  {
    id: "sarola",
    name: "Sarola",
    kind: "village",
    coords: [31.417, 78.223],
    population: 420,
    flood: { score: 27, velocity: 0.5 },
    landslide: { score: 35, velocity: 1.2 },
    soilSaturation: 55,
    slope: 20,
    ksat: 13,
    smap: 0.28,
    rain6h: 12,
    rain24h: 30,
    hydro: "No rising trend",
    infrastructure: ["Village road"],
    affectedArea: 0.6,
  },
];

export function loc(id: string): Location {
  return LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0]!;
}

/** Effective risk for a location under the current demo scenario. */
export function riskFor(l: Location, hazard: Hazard, scenario: boolean) {
  const base = hazard === "flash_flood" ? l.flood : l.landslide;
  const bump = scenario ? (hazard === "flash_flood" ? 7 : 2) : 0;
  const score = Math.min(98, base.score + bump);
  const velocity = +(base.velocity + (scenario ? (hazard === "flash_flood" ? 6 : 2) : 0)).toFixed(1);
  return { score, velocity, level: levelOf(score) };
}

export function soilFor(l: Location, scenario: boolean) {
  return Math.min(98, l.soilSaturation + (scenario ? 8 : 0));
}

export function dominantHazard(l: Location, scenario: boolean): Hazard {
  return riskFor(l, "flash_flood", scenario).score >= riskFor(l, "landslide", scenario).score
    ? "flash_flood"
    : "landslide";
}

/* ---------------- Alerts ---------------- */

export interface Alert {
  id: string;
  severity: RiskLevel;
  hazard: Hazard;
  locId: string;
  time: string;
  riskScore: number;
  velocity: number;
  why: string;
  factors: string[];
  actions: string[];
}

export const ALERTS: Alert[] = [
  {
    id: "ALT-1041",
    severity: "CRITICAL",
    hazard: "flash_flood",
    locId: "ralchham",
    time: "14:18 IST · 6 Sep 2026",
    riskScore: 82,
    velocity: 12,
    why: "Flash-flood risk crossed the critical threshold (82) and is rising at +12/hr.",
    factors: [
      "46 mm rainfall in the last 6 h",
      "Soil saturation estimated at 87%",
      "Baspa river level +0.9 m in 6 h",
    ],
    actions: [
      "Issue CRITICAL alert to Ralchham via SMS / IVR",
      "Move riverside households to Rakchham Community Hall",
      "Suspend movement along the Sangla–Chitkul road near the river",
    ],
  },
  {
    id: "ALT-1040",
    severity: "HIGH",
    hazard: "flash_flood",
    locId: "sangla-w3",
    time: "13:52 IST · 6 Sep 2026",
    riskScore: 73,
    velocity: 8.3,
    why: "Flash-flood risk rising steadily with river level and saturated soil.",
    factors: [
      "41 mm rainfall in the last 6 h",
      "Soil saturation estimated at 81%",
      "Baspa river level +0.7 m in 6 h",
    ],
    actions: [
      "Issue HIGH alert to Sangla Ward 3",
      "Prepare Sangla Helipad Ground shelter for occupancy",
      "Brief ward volunteers on evacuation route R1",
    ],
  },
  {
    id: "ALT-1039",
    severity: "HIGH",
    hazard: "landslide",
    locId: "chitkul",
    time: "13:30 IST · 6 Sep 2026",
    riskScore: 69,
    velocity: 15,
    why: "Landslide risk rising fastest in the district on a steep, saturated slope.",
    factors: [
      "38 mm rainfall in the last 6 h",
      "Slope 32° with debris already saturated",
      "Spring discharge rising on the old road cut",
    ],
    actions: [
      "Restrict the old Chitkul road (route R3)",
      "Keep SDRF team on standby at the debris zone",
      "Alert Chitkul school administration",
    ],
  },
  {
    id: "ALT-1038",
    severity: "MODERATE",
    hazard: "flash_flood",
    locId: "rarang",
    time: "12:45 IST · 6 Sep 2026",
    riskScore: 58,
    velocity: 4,
    why: "Moderate flash-flood risk with continued rainfall forecast.",
    factors: ["22 mm rainfall in the last 6 h", "Soil saturation estimated at 66%"],
    actions: ["Continue monitoring", "No public alert required yet"],
  },
];

/* ---------------- Evacuation routes ---------------- */

export type RouteStatus = "RECOMMENDED" | "LIMITED" | "BLOCKED";

export interface EvacRoute {
  id: string;
  label: string;
  dest: string;
  distance: string;
  time: string;
  baseStatus: RouteStatus;
  issues: { text: string; scenarioOnly?: boolean }[];
  path: [number, number][];
}

export const EVAC_ROUTES: EvacRoute[] = [
  {
    id: "R1",
    label: "Route 1",
    dest: "Sangla Helipad Ground",
    distance: "6.2 km",
    time: "~75 min",
    baseStatus: "RECOMMENDED",
    issues: [],
    path: [
      [31.408, 78.328],
      [31.415, 78.315],
      [31.422, 78.285],
      [31.43, 78.268],
    ],
  },
  {
    id: "R2",
    label: "Route 2",
    dest: "Sangla bridge crossing",
    distance: "4.8 km",
    time: "~60 min",
    baseStatus: "LIMITED",
    issues: [
      { text: "Flood exposure at Sangla bridge" },
      { text: "Access restricted while river level is rising", scenarioOnly: true },
    ],
    path: [
      [31.408, 78.328],
      [31.418, 78.295],
      [31.425, 78.27],
      [31.428, 78.272],
    ],
  },
  {
    id: "R3",
    label: "Route 3",
    dest: "Old Chitkul road",
    distance: "9.1 km",
    time: "—",
    baseStatus: "BLOCKED",
    issues: [
      { text: "Landslide debris at the 4.1 km marker" },
      { text: "Road damage — no vehicle access" },
    ],
    path: [
      [31.408, 78.328],
      [31.39, 78.36],
      [31.372, 78.398],
      [31.362, 78.415],
    ],
  },
];

export function routeStatus(r: EvacRoute, scenario: boolean): RouteStatus {
  if (r.id === "R2" && scenario) return "BLOCKED";
  return r.baseStatus;
}

export const SHELTERS = [
  { name: "Sangla Helipad Ground", coords: [31.43, 78.268] as [number, number], capacity: 900 },
  { name: "Rakchham Community Hall", coords: [31.41, 78.331] as [number, number], capacity: 420 },
  { name: "Chitkul Govt School", coords: [31.35, 78.443] as [number, number], capacity: 300 },
];

/* ---------------- Map geometry ---------------- */

export const RIVER_PATH: [number, number][] = [
  [31.345, 78.455],
  [31.362, 78.412],
  [31.383, 78.372],
  [31.402, 78.338],
  [31.418, 78.302],
  [31.428, 78.272],
  [31.458, 78.245],
  [31.498, 78.228],
  [31.53, 78.208],
];

export const ROAD_PATH: [number, number][] = [
  [31.426, 78.268],
  [31.412, 78.312],
  [31.395, 78.345],
  [31.368, 78.412],
  [31.35, 78.443],
];

export const FLOOD_ZONES: { locId: string; radius: number; kind: "flood" | "landslide" }[] = [
  { locId: "ralchham", radius: 950, kind: "flood" },
  { locId: "sangla-w3", radius: 750, kind: "flood" },
  { locId: "kannu", radius: 550, kind: "flood" },
  { locId: "chitkul", radius: 800, kind: "landslide" },
  { locId: "rarang", radius: 500, kind: "flood" },
];

export const INFRA = [
  { name: "Sangla bridge", coords: [31.425, 78.27] as [number, number], note: "Flood exposure" },
  { name: "PHC Sangla", coords: [31.428, 78.273] as [number, number], note: "Operational" },
  { name: "Baspa HEPP intake", coords: [31.53, 78.208] as [number, number], note: "Monitoring" },
  { name: "Mobile tower", coords: [31.407, 78.326] as [number, number], note: "Operational" },
];

/* ---------------- Risk trajectory (Ralchham, flash flood) ---------------- */

export const TRAJECTORY_OBSERVED = [
  { time: "08:00", risk: 41 },
  { time: "09:00", risk: 45 },
  { time: "10:00", risk: 50 },
  { time: "11:00", risk: 56 },
  { time: "12:00", risk: 62 },
  { time: "13:00", risk: 69 },
  { time: "14:00", risk: 76 },
  { time: "14:20", risk: 82 },
];

export const TRAJECTORY_PROJECTED = [
  { time: "14:20", risk: 82 },
  { time: "15:00", risk: 86 },
  { time: "16:00", risk: 90 },
  { time: "17:00", risk: 92 },
  { time: "18:00", risk: 88 },
  { time: "19:00", risk: 84 },
];

export const TRAJECTORY_META = {
  current: 82,
  velocity: 12,
  expectedPeak: "≈ 92 around 17:30 IST",
  window: "15:30 – 19:00 IST",
  confidence: "87%",
};

/* ---------------- Environmental trend ---------------- */

export const ENV_TREND = [
  { time: "03:00", rain: 0, soil: 52 },
  { time: "04:00", rain: 0, soil: 52 },
  { time: "05:00", rain: 0.2, soil: 53 },
  { time: "06:00", rain: 0.5, soil: 54 },
  { time: "07:00", rain: 2, soil: 56 },
  { time: "08:00", rain: 6, soil: 60 },
  { time: "09:00", rain: 12, soil: 66 },
  { time: "10:00", rain: 9, soil: 71 },
  { time: "11:00", rain: 18, soil: 76 },
  { time: "12:00", rain: 14, soil: 81 },
  { time: "13:00", rain: 8, soil: 85 },
  { time: "14:00", rain: 22, soil: 87 },
];

/* ---------------- Disaster EOC ---------------- */

export const INCIDENT = {
  id: "INC-2026-091",
  name: "Baspa Valley Flash Flood Watch",
  severity: "CRITICAL" as RiskLevel,
  hazard: "flash_flood" as Hazard,
  started: "12:40 IST · 6 Sep 2026",
  district: "Kinnaur",
  status: "Active — monitoring & pre-emptive evacuation",
};

export const PRIORITY_ACTIONS = [
  "Issue CRITICAL SMS / IVR alert to Ralchham households",
  "Open Rakchham Community Hall as relief shelter",
  "Restrict Sangla–Chitkul road movement near the river",
  "Confirm NDRF Team 4 arrival from Shimla",
  "Brief district control room every 30 min",
];

export const TEAMS = [
  { name: "SDRF Team 2 — Rakchham", status: "Deployed" },
  { name: "NDRF Team 4 — Shimla", status: "En route · ETA 2.5 h" },
  { name: "Police — Sangla circle", status: "On site" },
  { name: "Medical rapid team — PHC Sangla", status: "On standby" },
];

/* ---------------- Predictions ---------------- */

export const PREDICTIONS = {
  flash_flood: {
    raw: 0.78,
    calibrated: 0.82,
    score: 82,
    level: "CRITICAL" as RiskLevel,
    inputs: [
      "46 mm rain in last 6 h",
      "78 mm antecedent rain (24 h)",
      "Soil saturation 87%",
      "Baspa level +0.9 m",
    ],
  },
  landslide: {
    raw: 0.31,
    calibrated: 0.27,
    score: 27,
    level: "LOW" as RiskLevel,
    inputs: ["Slope 18° at Ralchham", "Ksat 12.5 mm/hr", "Soil saturation 87%"],
  },
};

export function forecastSeries(scenario: boolean) {
  const bump = scenario ? 7 : 0;
  return [
    { time: "14:20", flood: 82, landslide: 54 },
    { time: "15:00", flood: 86 + bump, landslide: 54 },
    { time: "16:00", flood: 90 + bump, landslide: 55 },
    { time: "17:00", flood: 92 + bump, landslide: 55 },
    { time: "18:00", flood: 88 + bump, landslide: 56 },
    { time: "19:00", flood: 84 + bump, landslide: 56 },
    { time: "20:00", flood: 79 + bump, landslide: 56 },
  ].map((p) => ({ ...p, flood: Math.min(98, p.flood) }));
}

/* ---------------- Verification ---------------- */

export const VERIFICATION_SUMMARY = {
  total: 46,
  correct: 38,
  falseAlarms: 5,
  missed: 3,
  brier: 0.13,
};

export const CONFUSION = { tp: 28, fn: 3, fp: 5, tn: 10 };

export const RELIABILITY = [
  { bin: "0.1", observed: 5 },
  { bin: "0.2", observed: 12 },
  { bin: "0.3", observed: 18 },
  { bin: "0.4", observed: 30 },
  { bin: "0.5", observed: 38 },
  { bin: "0.6", observed: 52 },
  { bin: "0.7", observed: 66 },
  { bin: "0.8", observed: 80 },
  { bin: "0.9", observed: 88 },
];

export type VerificationStatus = "PENDING" | "CONFIRMED_EVENT" | "CONFIRMED_NON_EVENT" | "UNRESOLVED";

export const VERIFICATION_EVENTS: {
  id: string;
  locId: string;
  hazard: Hazard;
  date: string;
  predicted: number;
  outcome: string;
  status: VerificationStatus;
}[] = [
  {
    id: "E-039",
    locId: "ralchham",
    hazard: "flash_flood",
    date: "2 Sep 2026",
    predicted: 82,
    outcome: "Flash flood in Baspa channel — minor damage, no casualties",
    status: "CONFIRMED_EVENT",
  },
  {
    id: "E-038",
    locId: "chitkul",
    hazard: "landslide",
    date: "28 Aug 2026",
    predicted: 71,
    outcome: "Debris flow on the old road cut, road closed 6 h",
    status: "CONFIRMED_EVENT",
  },
  {
    id: "E-037",
    locId: "sangla-w3",
    hazard: "flash_flood",
    date: "24 Aug 2026",
    predicted: 63,
    outcome: "River stayed within banks — no flooding observed",
    status: "CONFIRMED_NON_EVENT",
  },
  {
    id: "E-036",
    locId: "rarang",
    hazard: "landslide",
    date: "21 Aug 2026",
    predicted: 58,
    outcome: "Field team verification in progress",
    status: "PENDING",
  },
  {
    id: "E-035",
    locId: "kannu",
    hazard: "flash_flood",
    date: "18 Aug 2026",
    predicted: 74,
    outcome: "Stream spate reported but extent unconfirmed",
    status: "UNRESOLVED",
  },
  {
    id: "E-034",
    locId: "sarola",
    hazard: "landslide",
    date: "12 Aug 2026",
    predicted: 80,
    outcome: "No landslide reported by field team",
    status: "CONFIRMED_NON_EVENT",
  },
];

/* ---------------- Model performance ---------------- */

export const MODELS = [
  {
    name: "XGBoost",
    status: "ACTIVE" as const,
    accuracy: 0.83,
    precision: 0.85,
    recall: 0.9,
    f1: 0.87,
    auc: 0.91,
    brier: 0.13,
  },
  {
    name: "Random Forest",
    status: "TESTING" as const,
    accuracy: 0.81,
    precision: 0.83,
    recall: 0.86,
    f1: 0.84,
    auc: 0.89,
    brier: 0.15,
  },
  {
    name: "Logistic Regression",
    status: "STANDBY" as const,
    accuracy: 0.77,
    precision: 0.79,
    recall: 0.81,
    f1: 0.8,
    auc: 0.85,
    brier: 0.18,
  },
];

export const ROC_CURVE = [
  { fpr: 0, tpr: 0 },
  { fpr: 0.05, tpr: 0.55 },
  { fpr: 0.1, tpr: 0.72 },
  { fpr: 0.2, tpr: 0.84 },
  { fpr: 0.3, tpr: 0.9 },
  { fpr: 0.5, tpr: 0.96 },
  { fpr: 1, tpr: 1 },
];

export const PR_CURVE = [
  { recall: 0, precision: 0.98 },
  { recall: 0.2, precision: 0.97 },
  { recall: 0.4, precision: 0.96 },
  { recall: 0.6, precision: 0.94 },
  { recall: 0.8, precision: 0.9 },
  { recall: 0.9, precision: 0.84 },
  { recall: 1, precision: 0.7 },
];

export const BRIER_TREND = [
  { month: "Apr", brier: 0.19 },
  { month: "May", brier: 0.18 },
  { month: "Jun", brier: 0.17 },
  { month: "Jul", brier: 0.16 },
  { month: "Aug", brier: 0.15 },
  { month: "Sep", brier: 0.13 },
];

export const MODEL_UPDATES = [
  "12 Aug 2026 — Retrained with post-monsoon 2025 event data",
  "28 Jul 2026 — Soil-state feature upgraded to SMAP + rain-gauge blending",
  "10 Jul 2026 — Calibration recalculated · Brier 0.15 → 0.14",
  "22 Jun 2026 — Random Forest promoted to TESTING",
];
