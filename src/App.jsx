import { useState, useEffect, useRef } from "react";

// ── Persistent Storage Helpers ─────────────────────────────────────────────
const STORAGE_KEYS = {
  crops: "agro_crops",
  activities: "agro_activities",
  harvests: "agro_harvests",
  expenses: "agro_expenses",
  plots: "agro_plots",
};

async function storageGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}
async function storageSet(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

// ── Seed Data ──────────────────────────────────────────────────────────────
const SEED_CROPS = [
  {
    id: 1,
    name: "Cassava",
    emoji: "🌿",
    type: "Root Crop",
    plot: "Plot A",
    planted: "2026-01-15",
    expectedHarvest: "2026-10-15",
    growthPct: 68,
    status: "Growing",
    irrigated: true,
    notes: "TMS 30572 variety",
  },
  {
    id: 2,
    name: "Maize",
    emoji: "🌽",
    type: "Cereal",
    plot: "Plot B",
    planted: "2026-03-20",
    expectedHarvest: "2026-07-20",
    growthPct: 45,
    status: "Pest Alert",
    irrigated: false,
    notes: "Fall armyworm detected",
  },
  {
    id: 3,
    name: "Yam",
    emoji: "🍠",
    type: "Tuber",
    plot: "Plot A",
    planted: "2026-02-01",
    expectedHarvest: "2026-06-20",
    growthPct: 82,
    status: "Near Harvest",
    irrigated: false,
    notes: "White yam, 3 heaps",
  },
  {
    id: 4,
    name: "Plantain",
    emoji: "🍌",
    type: "Fruit",
    plot: "Plot C",
    planted: "2026-05-01",
    expectedHarvest: "2026-11-01",
    growthPct: 30,
    status: "Seedling",
    irrigated: true,
    notes: "False Horn variety",
  },
  {
    id: 5,
    name: "Groundnut",
    emoji: "🥜",
    type: "Legume",
    plot: "Plot B",
    planted: "2026-03-01",
    expectedHarvest: "2026-07-01",
    growthPct: 55,
    status: "Flowering",
    irrigated: false,
    notes: "Samnut 24",
  },
];

const SEED_ACTIVITIES = [
  {
    id: 1,
    date: "2026-06-04",
    type: "Irrigation",
    crop: "All Plots",
    plot: "All",
    cost: 2000,
    notes: "Morning irrigation cycle complete",
  },
  {
    id: 2,
    date: "2026-06-03",
    type: "Pesticide",
    crop: "Maize",
    plot: "Plot B",
    cost: 8500,
    notes: "Applied Cypermethrin 10EC for armyworm",
  },
  {
    id: 3,
    date: "2026-06-01",
    type: "Soil Test",
    crop: "—",
    plot: "Plot A",
    cost: 3000,
    notes: "pH: 6.1, NPK adequate",
  },
  {
    id: 4,
    date: "2026-05-30",
    type: "Weeding",
    crop: "Cassava",
    plot: "Plot A",
    cost: 5000,
    notes: "Manual weeding, 3 workers",
  },
  {
    id: 5,
    date: "2026-05-28",
    type: "Fertilizer",
    crop: "Groundnut",
    plot: "Plot B",
    cost: 12000,
    notes: "NPK 20-10-10 applied at 50kg/ha",
  },
  {
    id: 6,
    date: "2026-05-25",
    type: "Planting",
    crop: "Plantain",
    plot: "Plot C",
    cost: 15000,
    notes: "100 suckers planted at 3x3m spacing",
  },
];

const SEED_PLOTS = [
  {
    id: 1,
    name: "Plot A",
    area: 5,
    soil: "Loamy",
    gps: "5.1164° N, 7.3668° E",
    status: "Active",
  },
  {
    id: 2,
    name: "Plot B",
    area: 4,
    soil: "Sandy Loam",
    gps: "5.1180° N, 7.3690° E",
    status: "Active",
  },
  {
    id: 3,
    name: "Plot C",
    area: 3,
    soil: "Clay Loam",
    gps: "5.1145° N, 7.3650° E",
    status: "Active",
  },
];

const MARKET_PRICES = [
  { crop: "Maize", emoji: "🌽", price: 360, change: 5, unit: "kg" },
  { crop: "Yam", emoji: "🍠", price: 750, change: 12, unit: "kg" },
  { crop: "Cassava", emoji: "🌿", price: 180, change: -3, unit: "kg" },
  { crop: "Plantain", emoji: "🍌", price: 220, change: 22, unit: "bunch" },
  { crop: "Rice (local)", emoji: "🌾", price: 1200, change: -1, unit: "kg" },
  { crop: "Groundnut", emoji: "🥜", price: 540, change: 8, unit: "kg" },
  { crop: "Tomato", emoji: "🍅", price: 490, change: -15, unit: "crate" },
  { crop: "Pepper", emoji: "🌶", price: 980, change: 6, unit: "kg" },
  { crop: "Cocoyam", emoji: "🫚", price: 310, change: 3, unit: "kg" },
  { crop: "Palm Oil", emoji: "🫙", price: 2100, change: 9, unit: "litre" },
];

// ── Helpers ────────────────────────────────────────────────────────────────
const fmtN = (n) => "₦" + Number(n).toLocaleString("en-NG");
const today = () => new Date().toISOString().split("T")[0];
const daysLeft = (d) => {
  const diff = new Date(d) - new Date();
  return diff < 0 ? "Overdue" : Math.ceil(diff / 86400000) + " days";
};
const statusColor = (s) =>
  ({
    Growing: "#27500A",
    "Pest Alert": "#854F0B",
    "Near Harvest": "#185FA5",
    Seedling: "#3B6D11",
    Flowering: "#0F6E56",
    Harvested: "#888780",
    Overdue: "#A32D2D",
  })[s] || "#444";
const statusBg = (s) =>
  ({
    Growing: "#EAF3DE",
    "Pest Alert": "#FAEEDA",
    "Near Harvest": "#E6F1FB",
    Seedling: "#E1F5EE",
    Flowering: "#E1F5EE",
    Harvested: "#F1EFE8",
    Overdue: "#FCEBEB",
  })[s] || "#F1EFE8";

// ── AI Advisor ─────────────────────────────────────────────────────────────
async function askAdvisor(messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `You are AgroAdvisor, an expert agricultural extension officer specializing in Nigerian farming, particularly Southeast Nigeria (Abia, Imo, Enugu, Rivers states). You provide practical, actionable advice on crop production, pest management, soil health, market strategies, and farm finance. Be concise, friendly, and use local context (FMARD, ADPs, local markets, Nigerian weather patterns). When mentioning prices, use Naira (₦).`,
      messages,
    }),
  });
  const data = await res.json();
  return (
    data.content?.[0]?.text ||
    "Sorry, I could not get a response. Please try again."
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════
export default function AgroInfoSystem() {
  const [tab, setTab] = useState("dashboard");
  const [crops, setCrops] = useState([]);
  const [activities, setActivities] = useState([]);
  const [plots, setPlots] = useState([]);
  const [harvests, setHarvests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load from storage on mount
  useEffect(() => {
    (async () => {
      const c = await storageGet(STORAGE_KEYS.crops);
      const a = await storageGet(STORAGE_KEYS.activities);
      const p = await storageGet(STORAGE_KEYS.plots);
      const h = await storageGet(STORAGE_KEYS.harvests);
      setCrops(c || SEED_CROPS);
      setActivities(a || SEED_ACTIVITIES);
      setPlots(p || SEED_PLOTS);
      setHarvests(h || []);
      setLoading(false);
    })();
  }, []);

  // Persist whenever data changes
  useEffect(() => {
    if (!loading) storageSet(STORAGE_KEYS.crops, crops);
  }, [crops]);
  useEffect(() => {
    if (!loading) storageSet(STORAGE_KEYS.activities, activities);
  }, [activities]);
  useEffect(() => {
    if (!loading) storageSet(STORAGE_KEYS.plots, plots);
  }, [plots]);
  useEffect(() => {
    if (!loading) storageSet(STORAGE_KEYS.harvests, harvests);
  }, [harvests]);

  if (loading)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
          fontFamily: "Georgia, serif",
          color: "#27500A",
          fontSize: 18,
        }}
      >
        🌱 Loading AgroInfo...
      </div>
    );

  const totalCost = activities.reduce((s, a) => s + Number(a.cost || 0), 0);
  const totalHarvestVal = harvests.reduce(
    (s, h) => s + Number(h.value || 0),
    0,
  );

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "crops", label: "Crops", icon: "🌱" },
    { id: "activities", label: "Activities", icon: "📋" },
    { id: "harvests", label: "Harvests", icon: "🧺" },
    { id: "market", label: "Market", icon: "📈" },
    { id: "plots", label: "Plots", icon: "🗺️" },
    { id: "advisor", label: "AI Advisor", icon: "🤖" },
  ];

  return (
    <div
      style={{
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        background: "#f2f5ee",
        minHeight: "100vh",
      }}
    >
      {/* Header */}
      <div
        style={{
          background:
            "linear-gradient(135deg,#1a3d07 0%,#2d6010 60%,#4a9428 100%)",
          padding: "0 1.5rem",
          display: "flex",
          alignItems: "center",
          gap: 12,
          height: 56,
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <span style={{ fontSize: 22 }}>🌾</span>
        <span
          style={{
            color: "#fff",
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: 0.3,
            fontFamily: "Georgia, serif",
          }}
        >
          AgroInfo Nigeria
        </span>
        <span
          style={{
            color: "rgba(255,255,255,0.55)",
            fontSize: 12,
            marginLeft: 4,
          }}
        >
          Abia State
        </span>
        <div
          style={{
            marginLeft: "auto",
            background: "rgba(255,255,255,0.15)",
            borderRadius: 20,
            padding: "3px 12px",
            color: "#d4f5a0",
            fontSize: 12,
          }}
        >
          {new Date().toLocaleDateString("en-NG", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
      </div>

      {/* Nav */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #d8e8c8",
          display: "flex",
          gap: 0,
          overflowX: "auto",
          padding: "0 1rem",
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: "none",
              border: "none",
              padding: "10px 14px",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: tab === t.id ? 600 : 400,
              color: tab === t.id ? "#27500A" : "#555",
              borderBottom:
                tab === t.id
                  ? "2.5px solid #3B6D11"
                  : "2.5px solid transparent",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 5,
              transition: "all 0.15s",
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "1.5rem", maxWidth: 1100, margin: "0 auto" }}>
        {tab === "dashboard" && (
          <Dashboard
            crops={crops}
            activities={activities}
            harvests={harvests}
            plots={plots}
            totalCost={totalCost}
            totalHarvestVal={totalHarvestVal}
            setTab={setTab}
          />
        )}
        {tab === "crops" && (
          <Crops crops={crops} setCrops={setCrops} plots={plots} />
        )}
        {tab === "activities" && (
          <Activities
            activities={activities}
            setActivities={setActivities}
            crops={crops}
            plots={plots}
          />
        )}
        {tab === "harvests" && (
          <Harvests
            harvests={harvests}
            setHarvests={setHarvests}
            crops={crops}
            plots={plots}
          />
        )}
        {tab === "market" && <Market />}
        {tab === "plots" && (
          <Plots
            plots={plots}
            setPlots={setPlots}
            crops={crops}
            activities={activities}
          />
        )}
        {tab === "advisor" && (
          <AIAdvisor crops={crops} activities={activities} />
        )}
      </div>
    </div>
  );
}

// ── STYLES ─────────────────────────────────────────────────────────────────
const S = {
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "1.2rem",
    border: "1px solid #dce8cf",
    marginBottom: 14,
  },
  title: {
    fontSize: 15,
    fontWeight: 700,
    color: "#1a3d07",
    marginBottom: 12,
    display: "flex",
    alignItems: "center",
    gap: 7,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: "#1a3d07",
    marginBottom: 3,
    fontFamily: "Georgia, serif",
  },
  pageSub: { fontSize: 13, color: "#666", marginBottom: 18 },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
    marginBottom: 14,
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 14,
    marginBottom: 14,
  },
  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 12,
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: 600,
    color: "#27500A",
    marginBottom: 4,
    display: "block",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    width: "100%",
    padding: "7px 10px",
    border: "1px solid #ccc",
    borderRadius: 7,
    fontFamily: "inherit",
    fontSize: 13,
    outline: "none",
    boxSizing: "border-box",
  },
  btnPrimary: {
    background: "#2d6010",
    color: "#fff",
    border: "none",
    borderRadius: 7,
    padding: "8px 18px",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  btnDanger: {
    background: "#c0392b",
    color: "#fff",
    border: "none",
    borderRadius: 7,
    padding: "6px 12px",
    fontFamily: "inherit",
    fontSize: 12,
    cursor: "pointer",
  },
  btnSecondary: {
    background: "#EAF3DE",
    color: "#27500A",
    border: "1px solid #97C459",
    borderRadius: 7,
    padding: "7px 14px",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  badge: (bg, col) => ({
    background: bg,
    color: col,
    padding: "2px 9px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
    display: "inline-block",
  }),
  th: {
    background: "#EAF3DE",
    color: "#1a3d07",
    fontWeight: 700,
    padding: "8px 10px",
    textAlign: "left",
    fontSize: 12,
  },
  td: {
    padding: "8px 10px",
    borderBottom: "1px solid #eef4e8",
    fontSize: 13,
    verticalAlign: "middle",
  },
};

// ── STAT CARD ──────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = "#27500A" }) {
  return (
    <div style={{ ...S.card, marginBottom: 0 }}>
      <div style={{ float: "right", fontSize: 24 }}>{icon}</div>
      <div
        style={{
          fontSize: 11,
          color: "#666",
          textTransform: "uppercase",
          letterSpacing: 0.5,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          color,
          lineHeight: 1.2,
          margin: "4px 0",
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: "#3B6D11" }}>{sub}</div>
    </div>
  );
}

// ── DASHBOARD ──────────────────────────────────────────────────────────────
function Dashboard({
  crops,
  activities,
  harvests,
  plots,
  totalCost,
  totalHarvestVal,
  setTab,
}) {
  const activeCrops = crops.filter((c) => c.status !== "Harvested").length;
  const totalArea = plots.reduce((s, p) => s + Number(p.area), 0);
  const pestAlerts = crops.filter((c) => c.status === "Pest Alert").length;
  const nearHarvest = crops.filter((c) => c.status === "Near Harvest").length;

  return (
    <div>
      <div style={S.pageTitle}>📊 Farm Dashboard</div>
      <div style={S.pageSub}>Abia State, Southeast Nigeria — Overview</div>

      <div style={S.grid4}>
        <StatCard
          icon="🌱"
          label="Active Crops"
          value={activeCrops}
          sub={`${crops.length} total registered`}
        />
        <StatCard
          icon="🗺️"
          label="Total Farm Area"
          value={`${totalArea} ha`}
          sub={`${plots.length} plots`}
        />
        <StatCard
          icon="💰"
          label="Total Input Cost"
          value={fmtN(totalCost)}
          sub="All recorded expenses"
          color="#854F0B"
        />
        <StatCard
          icon="🧺"
          label="Harvest Revenue"
          value={fmtN(totalHarvestVal)}
          sub="Recorded harvests"
          color="#185FA5"
        />
      </div>

      <div style={S.grid2}>
        {/* Crop Status Summary */}
        <div style={S.card}>
          <div style={S.title}>🌾 Crop Growth Status</div>
          {crops.length === 0 && (
            <div style={{ color: "#888", fontSize: 13 }}>
              No crops yet.{" "}
              <button
                style={{
                  color: "#27500A",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
                onClick={() => setTab("crops")}
              >
                Add one →
              </button>
            </div>
          )}
          {crops.map((crop) => (
            <div key={crop.id} style={{ marginBottom: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  marginBottom: 3,
                }}
              >
                <span style={{ fontWeight: 500 }}>
                  {crop.emoji} {crop.name}
                </span>
                <span
                  style={S.badge(
                    statusBg(crop.status),
                    statusColor(crop.status),
                  )}
                >
                  {crop.status}
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  background: "#EAF3DE",
                  borderRadius: 4,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${crop.growthPct}%`,
                    background:
                      crop.growthPct > 70
                        ? "#3B6D11"
                        : crop.growthPct > 40
                          ? "#97C459"
                          : "#EF9F27",
                    borderRadius: 4,
                    transition: "width 0.8s",
                  }}
                />
              </div>
              <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
                {crop.growthPct}% grown — Harvest in{" "}
                {daysLeft(crop.expectedHarvest)}
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activities */}
        <div style={S.card}>
          <div style={S.title}>📋 Recent Activities</div>
          {activities.slice(0, 6).map((a) => (
            <div
              key={a.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 0",
                borderBottom: "1px solid #f0f4ea",
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>
                  {a.type} — {a.crop}
                </div>
                <div style={{ fontSize: 11, color: "#888" }}>
                  {a.date} · {a.plot}
                </div>
              </div>
              <div style={{ fontWeight: 600, color: "#c0392b", fontSize: 13 }}>
                {fmtN(a.cost)}
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <div style={{ color: "#888", fontSize: 13 }}>
              No activities logged yet.
            </div>
          )}
          <button
            style={{ ...S.btnSecondary, marginTop: 10, fontSize: 12 }}
            onClick={() => setTab("activities")}
          >
            View all →
          </button>
        </div>
      </div>

      <div style={S.grid3}>
        {/* Alerts */}
        <div style={S.card}>
          <div style={S.title}>⚠️ Alerts</div>
          {pestAlerts > 0 && (
            <Alert
              color="#c0392b"
              text={`${pestAlerts} crop(s) have pest alerts`}
            />
          )}
          {nearHarvest > 0 && (
            <Alert
              color="#EF9F27"
              text={`${nearHarvest} crop(s) approaching harvest`}
            />
          )}
          <Alert color="#27500A" text="Market prices updated today" />
          <Alert
            color="#185FA5"
            text="FMARD: Subsidised fertilizer available Aba depot until Jun 30"
          />
          {pestAlerts === 0 && nearHarvest === 0 && (
            <div style={{ color: "#3B6D11", fontSize: 13 }}>
              ✅ All crops are on track.
            </div>
          )}
        </div>
        {/* Plot Summary */}
        <div style={S.card}>
          <div style={S.title}>🗺️ Plot Summary</div>
          {plots.map((p) => {
            const plotCrops = crops.filter((c) => c.plot === p.name);
            return (
              <div
                key={p.id}
                style={{
                  marginBottom: 10,
                  padding: "8px 10px",
                  background: "#f8faf4",
                  borderRadius: 8,
                  border: "1px solid #dce8cf",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {p.name} — {p.area} ha
                </div>
                <div style={{ fontSize: 12, color: "#555" }}>
                  {p.soil} · {plotCrops.length} crop(s)
                </div>
                <div style={{ fontSize: 12, color: "#3B6D11", marginTop: 2 }}>
                  {plotCrops.map((c) => c.emoji + c.name).join(", ") ||
                    "No crops"}
                </div>
              </div>
            );
          })}
        </div>
        {/* Market Quick */}
        <div style={S.card}>
          <div style={S.title}>📈 Market Prices</div>
          {MARKET_PRICES.slice(0, 5).map((m) => (
            <div
              key={m.crop}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "5px 0",
                borderBottom: "1px solid #f0f4ea",
                fontSize: 13,
              }}
            >
              <span>
                {m.emoji} {m.crop}
              </span>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <strong>
                  {fmtN(m.price)}/{m.unit}
                </strong>
                <span
                  style={S.badge(
                    m.change > 0 ? "#EAF3DE" : "#FCEBEB",
                    m.change > 0 ? "#27500A" : "#c0392b",
                  )}
                >
                  {m.change > 0 ? "+" : ""}
                  {m.change}%
                </span>
              </span>
            </div>
          ))}
          <button
            style={{ ...S.btnSecondary, marginTop: 10, fontSize: 12 }}
            onClick={() => setTab("market")}
          >
            Full market →
          </button>
        </div>
      </div>
    </div>
  );
}

function Alert({ color, text }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        marginBottom: 8,
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: color,
          marginTop: 4,
          flexShrink: 0,
        }}
      />
      <div style={{ fontSize: 12, color: "#333" }}>{text}</div>
    </div>
  );
}

// ── CROPS ──────────────────────────────────────────────────────────────────
function Crops({ crops, setCrops, plots }) {
  const empty = {
    name: "",
    emoji: "🌿",
    type: "Root Crop",
    plot: "Plot A",
    planted: today(),
    expectedHarvest: "",
    growthPct: 0,
    status: "Growing",
    irrigated: false,
    notes: "",
  };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const cropTypes = [
    "Root Crop",
    "Cereal",
    "Tuber",
    "Fruit",
    "Legume",
    "Vegetable",
    "Tree Crop",
  ];
  const statuses = [
    "Growing",
    "Seedling",
    "Flowering",
    "Pest Alert",
    "Near Harvest",
    "Harvested",
  ];
  const emojis = [
    "🌿",
    "🌽",
    "🍠",
    "🍌",
    "🥜",
    "🌾",
    "🍅",
    "🌶",
    "🫙",
    "🫚",
    "🥬",
    "🥦",
  ];

  const save = () => {
    if (!form.name.trim()) return alert("Crop name is required");
    if (!form.expectedHarvest)
      return alert("Expected harvest date is required");
    if (editing) {
      setCrops(
        crops.map((c) => (c.id === editing ? { ...form, id: editing } : c)),
      );
    } else {
      setCrops([...crops, { ...form, id: Date.now() }]);
    }
    setForm(empty);
    setEditing(null);
    setShowForm(false);
  };

  const del = (id) => {
    if (confirm("Delete this crop?"))
      setCrops(crops.filter((c) => c.id !== id));
  };
  const edit = (c) => {
    setForm({ ...c });
    setEditing(c.id);
    setShowForm(true);
  };
  const updateGrowth = (id, val) =>
    setCrops(
      crops.map((c) => (c.id === id ? { ...c, growthPct: Number(val) } : c)),
    );
  const updateStatus = (id, val) =>
    setCrops(crops.map((c) => (c.id === id ? { ...c, status: val } : c)));

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 18,
        }}
      >
        <div>
          <div style={S.pageTitle}>🌱 Crop Management</div>
          <div style={S.pageSub}>{crops.length} crops registered</div>
        </div>
        <button
          style={S.btnPrimary}
          onClick={() => {
            setForm(empty);
            setEditing(null);
            setShowForm(!showForm);
          }}
        >
          {showForm ? "✕ Cancel" : "+ Add Crop"}
        </button>
      </div>

      {showForm && (
        <div
          style={{ ...S.card, border: "2px solid #3B6D11", marginBottom: 20 }}
        >
          <div style={S.title}>{editing ? "✏️ Edit Crop" : "➕ New Crop"}</div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 12,
            }}
          >
            <div>
              <label style={S.label}>Emoji</label>
              <select
                style={S.input}
                value={form.emoji}
                onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              >
                {emojis.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Crop Name *</label>
              <input
                style={S.input}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Cassava"
              />
            </div>
            <div>
              <label style={S.label}>Type</label>
              <select
                style={S.input}
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {cropTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Plot</label>
              <select
                style={S.input}
                value={form.plot}
                onChange={(e) => setForm({ ...form, plot: e.target.value })}
              >
                {plots.map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
                <option>Other</option>
              </select>
            </div>
            <div>
              <label style={S.label}>Planting Date</label>
              <input
                type="date"
                style={S.input}
                value={form.planted}
                onChange={(e) => setForm({ ...form, planted: e.target.value })}
              />
            </div>
            <div>
              <label style={S.label}>Expected Harvest *</label>
              <input
                type="date"
                style={S.input}
                value={form.expectedHarvest}
                onChange={(e) =>
                  setForm({ ...form, expectedHarvest: e.target.value })
                }
              />
            </div>
            <div>
              <label style={S.label}>Status</label>
              <select
                style={S.input}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Growth % (0–100)</label>
              <input
                type="number"
                min="0"
                max="100"
                style={S.input}
                value={form.growthPct}
                onChange={(e) =>
                  setForm({
                    ...form,
                    growthPct: Math.min(
                      100,
                      Math.max(0, Number(e.target.value)),
                    ),
                  })
                }
              />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                paddingTop: 18,
              }}
            >
              <input
                type="checkbox"
                id="irr"
                checked={form.irrigated}
                onChange={(e) =>
                  setForm({ ...form, irrigated: e.target.checked })
                }
              />
              <label htmlFor="irr" style={{ fontSize: 13, color: "#333" }}>
                Irrigated
              </label>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={S.label}>Notes</label>
            <textarea
              style={{ ...S.input, height: 60, resize: "vertical" }}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Variety, observations..."
            />
          </div>
          <button style={{ ...S.btnPrimary, marginTop: 10 }} onClick={save}>
            💾 Save Crop
          </button>
        </div>
      )}

      {crops.length === 0 && (
        <div
          style={{
            ...S.card,
            textAlign: "center",
            color: "#888",
            padding: "2rem",
          }}
        >
          No crops yet. Click "Add Crop" to start.
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 14,
        }}
      >
        {crops.map((crop) => (
          <div
            key={crop.id}
            style={{ ...S.card, marginBottom: 0, position: "relative" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div
                  style={{
                    fontSize: 28,
                    background: "#EAF3DE",
                    borderRadius: 8,
                    width: 44,
                    height: 44,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {crop.emoji}
                </div>
                <div>
                  <div
                    style={{ fontWeight: 700, fontSize: 14, color: "#1a3d07" }}
                  >
                    {crop.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#777" }}>
                    {crop.type} · {crop.plot}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button
                  style={{
                    background: "#EAF3DE",
                    border: "none",
                    borderRadius: 5,
                    padding: "4px 8px",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                  onClick={() => edit(crop)}
                >
                  ✏️
                </button>
                <button
                  style={{
                    background: "#FCEBEB",
                    border: "none",
                    borderRadius: 5,
                    padding: "4px 8px",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                  onClick={() => del(crop.id)}
                >
                  🗑️
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 8 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: "#555",
                  marginBottom: 3,
                }}
              >
                <span>Growth</span>
                <span>{crop.growthPct}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={crop.growthPct}
                onChange={(e) => updateGrowth(crop.id, e.target.value)}
                style={{ width: "100%", accentColor: "#3B6D11" }}
              />
            </div>

            <div
              style={{
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
                marginBottom: 8,
              }}
            >
              <span
                style={S.badge(statusBg(crop.status), statusColor(crop.status))}
              >
                {crop.status}
              </span>
              {crop.irrigated && (
                <span style={S.badge("#E6F1FB", "#185FA5")}>💧 Irrigated</span>
              )}
            </div>

            <select
              style={{
                ...S.input,
                fontSize: 12,
                padding: "4px 8px",
                marginBottom: 6,
              }}
              value={crop.status}
              onChange={(e) => updateStatus(crop.id, e.target.value)}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>

            <div style={{ fontSize: 11, color: "#666" }}>
              🌱 Planted: {crop.planted}
              <br />
              🧺 Harvest: {crop.expectedHarvest} (
              {daysLeft(crop.expectedHarvest)})<br />
              {crop.notes && <span>📝 {crop.notes}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── ACTIVITIES ─────────────────────────────────────────────────────────────
function Activities({ activities, setActivities, crops, plots }) {
  const empty = {
    type: "Irrigation",
    crop: "All Plots",
    plot: "All",
    date: today(),
    cost: "",
    notes: "",
  };
  const [form, setForm] = useState(empty);
  const [filter, setFilter] = useState("All");
  const actTypes = [
    "Planting",
    "Fertilizer",
    "Pesticide",
    "Irrigation",
    "Weeding",
    "Pruning",
    "Soil Test",
    "Harvest",
    "Other",
  ];

  const save = () => {
    if (!form.notes.trim())
      return alert("Please add a note describing the activity");
    setActivities([
      { ...form, id: Date.now(), cost: Number(form.cost) || 0 },
      ...activities,
    ]);
    setForm(empty);
  };
  const del = (id) => {
    if (confirm("Delete this record?"))
      setActivities(activities.filter((a) => a.id !== id));
  };

  const filtered =
    filter === "All" ? activities : activities.filter((a) => a.type === filter);
  const totalFiltered = filtered.reduce((s, a) => s + Number(a.cost), 0);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 14,
        }}
      >
        <div>
          <div style={S.pageTitle}>📋 Farm Activities</div>
          <div style={S.pageSub}>
            {activities.length} records · Total cost:{" "}
            {fmtN(activities.reduce((s, a) => s + Number(a.cost), 0))}
          </div>
        </div>
      </div>

      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.title}>➕ Log Activity</div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <div>
              <label style={S.label}>Date</label>
              <input
                type="date"
                style={S.input}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label style={S.label}>Activity Type</label>
              <select
                style={S.input}
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {actTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Crop</label>
              <select
                style={S.input}
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
              >
                <option>All Plots</option>
                {crops.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Plot</label>
              <select
                style={S.input}
                value={form.plot}
                onChange={(e) => setForm({ ...form, plot: e.target.value })}
              >
                <option>All</option>
                {plots.map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Cost (₦)</label>
              <input
                type="number"
                style={S.input}
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
          <div>
            <label style={S.label}>Notes *</label>
            <textarea
              style={{ ...S.input, height: 64, resize: "vertical" }}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Describe the activity, products used, quantities..."
            />
          </div>
          <button style={{ ...S.btnPrimary, marginTop: 10 }} onClick={save}>
            💾 Save Activity
          </button>
        </div>

        <div style={S.card}>
          <div style={S.title}>💰 Cost Breakdown by Type</div>
          {actTypes.map((t) => {
            const acts = activities.filter((a) => a.type === t);
            const cost = acts.reduce((s, a) => s + Number(a.cost), 0);
            if (!cost) return null;
            const totalCost = activities.reduce(
              (s, a) => s + Number(a.cost),
              0,
            );
            const pct = totalCost ? Math.round((cost / totalCost) * 100) : 0;
            return (
              <div key={t} style={{ marginBottom: 8 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    marginBottom: 2,
                  }}
                >
                  <span>
                    {t} ({acts.length})
                  </span>
                  <span style={{ fontWeight: 600 }}>
                    {fmtN(cost)} ({pct}%)
                  </span>
                </div>
                <div
                  style={{ height: 6, background: "#EAF3DE", borderRadius: 3 }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: "#3B6D11",
                      borderRadius: 3,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={S.card}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <div style={S.title}>
            📜 Activity Log{" "}
            {filter !== "All" && `— ${filter} (${fmtN(totalFiltered)})`}
          </div>
          <select
            style={{ ...S.input, width: "auto", fontSize: 12 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option>All</option>
            {actTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        {filtered.length === 0 && (
          <div style={{ color: "#888", fontSize: 13, padding: "1rem 0" }}>
            No records found.
          </div>
        )}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Date", "Type", "Crop", "Plot", "Cost", "Notes", ""].map(
                (h) => (
                  <th key={h} style={S.th}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} style={{ cursor: "default" }}>
                <td style={S.td}>{a.date}</td>
                <td style={S.td}>
                  <span style={S.badge("#EAF3DE", "#27500A")}>{a.type}</span>
                </td>
                <td style={S.td}>{a.crop}</td>
                <td style={S.td}>{a.plot}</td>
                <td style={S.td}>
                  <strong style={{ color: "#c0392b" }}>{fmtN(a.cost)}</strong>
                </td>
                <td style={{ ...S.td, maxWidth: 200, color: "#555" }}>
                  {a.notes}
                </td>
                <td style={S.td}>
                  <button style={S.btnDanger} onClick={() => del(a.id)}>
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── HARVESTS ───────────────────────────────────────────────────────────────
function Harvests({ harvests, setHarvests, crops, plots }) {
  const empty = {
    date: today(),
    crop: crops[0]?.name || "",
    plot: "Plot A",
    qty: "",
    unit: "kg",
    pricePerUnit: "",
    notes: "",
  };
  const [form, setForm] = useState(empty);

  const save = () => {
    if (!form.crop || !form.qty || !form.pricePerUnit)
      return alert("Fill in crop, quantity, and price");
    const value = Number(form.qty) * Number(form.pricePerUnit);
    setHarvests([
      {
        ...form,
        id: Date.now(),
        qty: Number(form.qty),
        pricePerUnit: Number(form.pricePerUnit),
        value,
      },
      ...harvests,
    ]);
    setForm({ ...empty, crop: form.crop });
  };
  const del = (id) => {
    if (confirm("Delete harvest record?"))
      setHarvests(harvests.filter((h) => h.id !== id));
  };

  const totalQty = harvests.reduce((s, h) => s + h.qty, 0);
  const totalVal = harvests.reduce((s, h) => s + h.value, 0);

  return (
    <div>
      <div style={S.pageTitle}>🧺 Harvest Records</div>
      <div style={S.pageSub}>
        {harvests.length} harvests · Total value: {fmtN(totalVal)} · Total qty:{" "}
        {totalQty.toLocaleString()} kg
      </div>

      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.title}>➕ Record Harvest</div>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div>
              <label style={S.label}>Date</label>
              <input
                type="date"
                style={S.input}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label style={S.label}>Crop</label>
              <select
                style={S.input}
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
              >
                {crops.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
                <option>Other</option>
              </select>
            </div>
            <div>
              <label style={S.label}>Plot</label>
              <select
                style={S.input}
                value={form.plot}
                onChange={(e) => setForm({ ...form, plot: e.target.value })}
              >
                {plots.map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Unit</label>
              <select
                style={S.input}
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                {[
                  "kg",
                  "bags",
                  "tubers",
                  "bunches",
                  "crates",
                  "litres",
                  "tonnes",
                ].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Quantity ({form.unit})</label>
              <input
                type="number"
                style={S.input}
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: e.target.value })}
                placeholder="0"
              />
            </div>
            <div>
              <label style={S.label}>Price per {form.unit} (₦)</label>
              <input
                type="number"
                style={S.input}
                value={form.pricePerUnit}
                onChange={(e) =>
                  setForm({ ...form, pricePerUnit: e.target.value })
                }
                placeholder="0"
              />
            </div>
          </div>
          <div style={{ marginTop: 10 }}>
            <label style={S.label}>Notes</label>
            <textarea
              style={{ ...S.input, height: 56, resize: "vertical" }}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Quality, buyer, destination..."
            />
          </div>
          {form.qty && form.pricePerUnit && (
            <div
              style={{
                background: "#EAF3DE",
                borderRadius: 8,
                padding: 10,
                marginTop: 10,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 12, color: "#555" }}>
                Estimated Revenue
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#1a3d07" }}>
                {fmtN(Number(form.qty) * Number(form.pricePerUnit))}
              </div>
            </div>
          )}
          <button style={{ ...S.btnPrimary, marginTop: 10 }} onClick={save}>
            💾 Save Harvest
          </button>
        </div>

        <div style={S.card}>
          <div style={S.title}>📊 Harvest Summary by Crop</div>
          {crops.map((c) => {
            const ch = harvests.filter((h) => h.crop === c.name);
            if (!ch.length) return null;
            const val = ch.reduce((s, h) => s + h.value, 0);
            const qty = ch.reduce((s, h) => s + h.qty, 0);
            return (
              <div
                key={c.id}
                style={{ padding: "8px 0", borderBottom: "1px solid #f0f4ea" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                  }}
                >
                  <span style={{ fontWeight: 500 }}>
                    {c.emoji} {c.name}
                  </span>
                  <span style={{ fontWeight: 700, color: "#1a3d07" }}>
                    {fmtN(val)}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: "#777" }}>
                  {qty.toLocaleString()} kg across {ch.length} harvest(s)
                </div>
              </div>
            );
          })}
          {harvests.length === 0 && (
            <div style={{ color: "#888", fontSize: 13 }}>
              No harvests recorded yet.
            </div>
          )}
          <div
            style={{
              marginTop: 12,
              padding: "10px 0",
              borderTop: "2px solid #dce8cf",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>Total Revenue</strong>
              <strong style={{ color: "#1a3d07" }}>{fmtN(totalVal)}</strong>
            </div>
          </div>
        </div>
      </div>

      <div style={S.card}>
        <div style={S.title}>📜 All Harvest Records</div>
        {harvests.length === 0 && (
          <div style={{ color: "#888", fontSize: 13 }}>No harvests yet.</div>
        )}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {[
                "Date",
                "Crop",
                "Plot",
                "Qty",
                "Price/unit",
                "Total Value",
                "Notes",
                "",
              ].map((h) => (
                <th key={h} style={S.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {harvests.map((h) => (
              <tr key={h.id}>
                <td style={S.td}>{h.date}</td>
                <td style={S.td}>{h.crop}</td>
                <td style={S.td}>{h.plot}</td>
                <td style={S.td}>
                  {h.qty.toLocaleString()} {h.unit}
                </td>
                <td style={S.td}>{fmtN(h.pricePerUnit)}</td>
                <td style={S.td}>
                  <strong style={{ color: "#1a3d07" }}>{fmtN(h.value)}</strong>
                </td>
                <td style={{ ...S.td, maxWidth: 160, color: "#555" }}>
                  {h.notes}
                </td>
                <td style={S.td}>
                  <button style={S.btnDanger} onClick={() => del(h.id)}>
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── MARKET ─────────────────────────────────────────────────────────────────
function Market() {
  const [qty, setQty] = useState(500);
  const [selectedCrop, setSelectedCrop] = useState(MARKET_PRICES[0]);
  const [search, setSearch] = useState("");

  const filtered = MARKET_PRICES.filter((m) =>
    m.crop.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div style={S.pageTitle}>📈 Market Prices</div>
      <div style={S.pageSub}>Aba Commodity Market — Updated today</div>

      <div style={S.grid2}>
        <div style={S.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <div style={S.title}>🏪 All Commodities</div>
            <input
              style={{ ...S.input, width: 160, fontSize: 12 }}
              placeholder="🔍 Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Crop", "Price", "Change", "Unit"].map((h) => (
                  <th key={h} style={S.th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr
                  key={m.crop}
                  onClick={() => setSelectedCrop(m)}
                  style={{
                    cursor: "pointer",
                    background:
                      selectedCrop.crop === m.crop ? "#EAF3DE" : "white",
                  }}
                >
                  <td style={S.td}>
                    {m.emoji} {m.crop}
                  </td>
                  <td style={{ ...S.td, fontWeight: 700 }}>{fmtN(m.price)}</td>
                  <td style={S.td}>
                    <span
                      style={S.badge(
                        m.change > 0 ? "#EAF3DE" : "#FCEBEB",
                        m.change > 0 ? "#27500A" : "#c0392b",
                      )}
                    >
                      {m.change > 0 ? "+" : ""}
                      {m.change}%
                    </span>
                  </td>
                  <td style={{ ...S.td, color: "#777" }}>per {m.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <div style={S.card}>
            <div style={S.title}>🧮 Revenue Calculator</div>
            <div style={{ marginBottom: 10 }}>
              <label style={S.label}>Select Commodity</label>
              <select
                style={S.input}
                value={selectedCrop.crop}
                onChange={(e) =>
                  setSelectedCrop(
                    MARKET_PRICES.find((m) => m.crop === e.target.value),
                  )
                }
              >
                {MARKET_PRICES.map((m) => (
                  <option key={m.crop}>{m.crop}</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={S.label}>Quantity ({selectedCrop.unit})</label>
              <input
                type="number"
                style={S.input}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
              />
            </div>
            <div
              style={{
                background: "linear-gradient(135deg,#1a3d07,#2d6010)",
                borderRadius: 10,
                padding: "1.2rem",
                color: "#fff",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>
                {qty.toLocaleString()} {selectedCrop.unit}s of{" "}
                {selectedCrop.crop} @ {fmtN(selectedCrop.price)}/
                {selectedCrop.unit}
              </div>
              <div style={{ fontSize: 32, fontWeight: 700 }}>
                {fmtN(qty * selectedCrop.price)}
              </div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
                Estimated gross revenue
              </div>
            </div>
          </div>

          <div
            style={{
              ...S.card,
              background: "linear-gradient(135deg,#EAF3DE,#FAEEDA)",
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#854F0B",
                textTransform: "uppercase",
                letterSpacing: 0.5,
                marginBottom: 6,
              }}
            >
              💡 Market Tip
            </div>
            <div style={{ fontSize: 13, color: "#333", lineHeight: 1.6 }}>
              Yam and plantain prices are up this week due to seasonal demand.
              Palm oil sees a 9% rise ahead of dry season. Consider timing
              cassava sales for next month when prices typically recover.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── PLOTS ──────────────────────────────────────────────────────────────────
function Plots({ plots, setPlots, crops, activities }) {
  const empty = {
    name: "",
    area: "",
    soil: "Loamy",
    gps: "",
    status: "Active",
  };
  const [form, setForm] = useState(empty);
  const [showForm, setShowForm] = useState(false);
  const soilTypes = [
    "Loamy",
    "Sandy Loam",
    "Clay Loam",
    "Sandy",
    "Clay",
    "Silty",
    "Peaty",
  ];

  const save = () => {
    if (!form.name || !form.area)
      return alert("Plot name and area are required");
    setPlots([...plots, { ...form, id: Date.now(), area: Number(form.area) }]);
    setForm(empty);
    setShowForm(false);
  };
  const del = (id) => {
    if (crops.some((c) => c.plot === plots.find((p) => p.id === id)?.name))
      return alert("Cannot delete a plot that has crops assigned to it.");
    if (confirm("Delete this plot?"))
      setPlots(plots.filter((p) => p.id !== id));
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 14,
        }}
      >
        <div>
          <div style={S.pageTitle}>🗺️ Farm Plots</div>
          <div style={S.pageSub}>
            {plots.length} plots ·{" "}
            {plots.reduce((s, p) => s + Number(p.area), 0)} ha total
          </div>
        </div>
        <button style={S.btnPrimary} onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Cancel" : "+ Add Plot"}
        </button>
      </div>

      {showForm && (
        <div
          style={{ ...S.card, border: "2px solid #3B6D11", marginBottom: 16 }}
        >
          <div style={S.title}>➕ New Plot</div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 10,
            }}
          >
            <div>
              <label style={S.label}>Plot Name</label>
              <input
                style={S.input}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Plot D"
              />
            </div>
            <div>
              <label style={S.label}>Area (hectares)</label>
              <input
                type="number"
                style={S.input}
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="0"
              />
            </div>
            <div>
              <label style={S.label}>Soil Type</label>
              <select
                style={S.input}
                value={form.soil}
                onChange={(e) => setForm({ ...form, soil: e.target.value })}
              >
                {soilTypes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>GPS Coordinates</label>
              <input
                style={S.input}
                value={form.gps}
                onChange={(e) => setForm({ ...form, gps: e.target.value })}
                placeholder="5.1164° N, 7.3668° E"
              />
            </div>
          </div>
          <button style={{ ...S.btnPrimary, marginTop: 10 }} onClick={save}>
            💾 Save Plot
          </button>
        </div>
      )}

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}
      >
        {plots.map((plot) => {
          const plotCrops = crops.filter((c) => c.plot === plot.name);
          const plotCost = activities
            .filter((a) => a.plot === plot.name || a.plot === "All")
            .reduce((s, a) => s + Number(a.cost), 0);
          return (
            <div key={plot.id} style={{ ...S.card, marginBottom: 0 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ fontSize: 32 }}>🗺️</div>
                <button style={S.btnDanger} onClick={() => del(plot.id)}>
                  🗑️
                </button>
              </div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 16,
                  color: "#1a3d07",
                  margin: "6px 0 2px",
                }}
              >
                {plot.name}
              </div>
              <div style={{ fontSize: 13, color: "#555" }}>
                📐 {plot.area} hectares · {plot.soil}
              </div>
              {plot.gps && (
                <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
                  📍 {plot.gps}
                </div>
              )}
              <div
                style={{
                  marginTop: 10,
                  padding: "8px",
                  background: "#f8faf4",
                  borderRadius: 7,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#27500A",
                    marginBottom: 4,
                  }}
                >
                  Crops on this plot:
                </div>
                {plotCrops.length === 0 ? (
                  <div style={{ fontSize: 12, color: "#888" }}>
                    No crops assigned
                  </div>
                ) : (
                  plotCrops.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        gap: 6,
                        alignItems: "center",
                        fontSize: 12,
                        marginBottom: 3,
                      }}
                    >
                      {c.emoji} {c.name}
                      <span
                        style={S.badge(
                          statusBg(c.status),
                          statusColor(c.status),
                        )}
                      >
                        {c.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div style={{ marginTop: 8, fontSize: 12, color: "#888" }}>
                💰 Recorded costs:{" "}
                <strong style={{ color: "#c0392b" }}>{fmtN(plotCost)}</strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── AI ADVISOR ─────────────────────────────────────────────────────────────
function AIAdvisor({ crops, activities }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "👋 Hello! I'm AgroAdvisor, your AI agricultural extension officer. I know your farm's current crop status and can answer questions about crop production, pest management, soil health, market timing, and farm planning. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const quickQuestions = [
    "What should I do about the pest alert on my maize?",
    "When is the best time to sell my yam this season?",
    "How do I improve soil fertility for my cassava plot?",
    "What intercropping options work well with plantain?",
    "How do I apply for NIRSAL or CBN agric loans?",
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput("");

    const farmContext = `[Farm context: Active crops: ${crops.map((c) => `${c.name} (${c.status}, ${c.growthPct}% grown, plot: ${c.plot})`).join(", ")}. Recent activities: ${activities
      .slice(0, 4)
      .map((a) => `${a.type} on ${a.crop} (${a.date})`)
      .join(", ")}.] `;

    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    const apiMessages = newMessages.map((m, i) => ({
      role: m.role,
      content:
        i === newMessages.length - 1 ? farmContext + m.content : m.content,
    }));

    try {
      const reply = await askAdvisor(apiMessages);
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content:
            "⚠️ Sorry, I couldn't connect to the AI service right now. Please try again.",
        },
      ]);
    }
    setLoading(false);
  };

  return (
    <div>
      <div style={S.pageTitle}>🤖 AI Farm Advisor</div>
      <div style={S.pageSub}>
        Powered by Claude AI — Ask anything about your farm
      </div>

      <div
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}
      >
        {quickQuestions.map((q) => (
          <button
            key={q}
            style={{ ...S.btnSecondary, fontSize: 12 }}
            onClick={() => send(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <div style={{ ...S.card, padding: 0, overflow: "hidden" }}>
        <div
          style={{
            height: 420,
            overflowY: "auto",
            padding: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: m.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  maxWidth: "80%",
                  padding: "10px 14px",
                  borderRadius:
                    m.role === "user"
                      ? "12px 12px 2px 12px"
                      : "12px 12px 12px 2px",
                  background: m.role === "user" ? "#2d6010" : "#f4f8ee",
                  color: m.role === "user" ? "#fff" : "#1a3d07",
                  fontSize: 13,
                  lineHeight: 1.6,
                  border: m.role === "assistant" ? "1px solid #dce8cf" : "none",
                  whiteSpace: "pre-wrap",
                }}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  background: "#f4f8ee",
                  border: "1px solid #dce8cf",
                  borderRadius: "12px 12px 12px 2px",
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "#555",
                }}
              >
                🌱 Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div
          style={{
            borderTop: "1px solid #dce8cf",
            padding: "0.75rem 1rem",
            display: "flex",
            gap: 8,
            background: "#fafcf7",
          }}
        >
          <input
            style={{ ...S.input, flex: 1 }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Ask about your crops, pests, market timing, loans..."
            disabled={loading}
          />
          <button
            style={{ ...S.btnPrimary, padding: "8px 16px" }}
            onClick={() => send()}
            disabled={loading}
          >
            {loading ? "..." : "Send ↗"}
          </button>
        </div>
      </div>
    </div>
  );
}
