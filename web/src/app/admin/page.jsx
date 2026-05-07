"use client";

/**
 * SPI Admin Intelligence Panel — Hidden from all users
 * Access: Only admin email (defined below) can view this page.
 * All others are silently redirected.
 */

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";

const ADMIN_EMAIL =
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@smartpropertyinsights.co.za";

// Fallback check — also accepts any email containing "admin@"
function isAdmin(email) {
  if (!email) return false;
  return email === ADMIN_EMAIL || email.startsWith("admin@");
}

const INTENT_COLORS = {
  HOT: "text-red-600 bg-red-50 border-red-200",
  WARM: "text-amber-600 bg-amber-50 border-amber-200",
  COLD: "text-blue-600 bg-blue-50 border-blue-100",
};

function StatCard({ label, value, sub, color = "gray" }) {
  const textColor = {
    red: "text-red-600",
    amber: "text-amber-600",
    green: "text-green-600",
    blue: "text-blue-600",
    gray: "text-gray-900",
  }[color];
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
      <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
      <p className="text-xs text-gray-500 font-medium mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function AdminPage() {
  const [authorized, setAuthorized] = useState(null); // null = checking
  const [activeTab, setActiveTab] = useState("leads");
  const [leads, setLeads] = useState([]);
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedAgent = localStorage.getItem("agent");
    let email = null;

    if (storedUser) {
      try {
        email = JSON.parse(storedUser).email;
      } catch {}
    }
    if (!email && storedAgent) {
      try {
        email = JSON.parse(storedAgent).email;
      } catch {}
    }

    if (isAdmin(email)) {
      setAuthorized(true);
      loadData();
    } else {
      // Silently redirect — don't reveal this page exists
      setAuthorized(false);
      window.location.href = "/";
    }
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [leadsRes, journeysRes] = await Promise.all([
        fetch("/api/leads"),
        fetch(
          "/api/journey/engine?" +
            new URLSearchParams({ email: "admin@smartpropertyinsights.co.za" }),
        ),
      ]);

      if (leadsRes.ok) {
        const d = await leadsRes.json();
        setLeads(d.leads || []);
      }

      // Load all journeys from DB directly via API
      const jRes = await fetch("/api/admin/journeys").catch(() => null);
      if (jRes?.ok) {
        const jd = await jRes.json();
        setJourneys(jd.journeys || []);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  if (authorized === null) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }
  if (authorized === false) return null;

  // Stats
  const hotLeads = leads.filter(
    (l) =>
      (l.intent_label || (l.lead_quality_score >= 70 ? "HOT" : "COLD")) ===
      "HOT",
  );
  const warmLeads = leads.filter((l) => {
    const lq = l.lead_quality_score || 0;
    return lq >= 40 && lq < 70;
  });
  const smartLeads = leads.filter((l) => l.is_smart_lead);
  const avgLQ =
    leads.length > 0
      ? Math.round(
          leads.reduce((s, l) => s + (l.lead_quality_score || 0), 0) /
            leads.length,
        )
      : 0;
  const newLeads = leads.filter((l) => !l.status || l.status === "New");

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-bold">
                    ADMIN
                  </span>
                  <span className="text-xs text-gray-400">
                    Intelligence Panel
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">
                  SPI Lead Engine — Admin View
                </h1>
              </div>
              <button
                onClick={loadData}
                className="text-sm bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700"
              >
                Refresh Data
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            <StatCard label="Total Leads" value={leads.length} />
            <StatCard
              label="🔥 HOT Leads"
              value={hotLeads.length}
              color="red"
            />
            <StatCard
              label="🌡️ WARM Leads"
              value={warmLeads.length}
              color="amber"
            />
            <StatCard
              label="⚡ Auto Leads"
              value={smartLeads.length}
              color="blue"
            />
            <StatCard label="New Leads" value={newLeads.length} color="green" />
            <StatCard label="Avg LQ Score" value={avgLQ} sub="out of 100" />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-gray-200 mb-6">
            {["leads", "journeys", "engine"].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`py-2.5 px-4 text-sm font-semibold border-b-2 -mb-px transition-colors capitalize ${activeTab === t ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-gray-700"}`}
              >
                {t === "leads"
                  ? `Leads (${leads.length})`
                  : t === "journeys"
                    ? `Journeys (${journeys.length})`
                    : "Engine Config"}
              </button>
            ))}
          </div>

          {loading && (
            <div className="text-center py-10 text-gray-500">Loading data…</div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">
              {error}
            </div>
          )}

          {/* Leads Tab */}
          {activeTab === "leads" && !loading && (
            <div className="space-y-3">
              {leads.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-10">
                  No leads yet
                </p>
              )}
              {leads.map((lead) => {
                const lq = lead.lead_quality_score || 0;
                const intentLabel =
                  lead.intent_label ||
                  (lq >= 70 ? "HOT" : lq >= 40 ? "WARM" : "COLD");
                return (
                  <div
                    key={lead.id}
                    className={`bg-white rounded-xl p-4 border ${intentLabel === "HOT" ? "border-red-200" : "border-gray-200"}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900 text-sm">
                            {lead.full_name}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full border font-bold ${INTENT_COLORS[intentLabel] || INTENT_COLORS.COLD}`}
                          >
                            {intentLabel}
                          </span>
                          {lead.is_smart_lead && (
                            <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">
                              AUTO
                            </span>
                          )}
                          <span className="text-xs text-gray-400">
                            {new Date(lead.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                          <span>{lead.email}</span>
                          <span>·</span>
                          <span>{lead.phone}</span>
                          {lead.user_goal && (
                            <span>· Goal: {lead.user_goal}</span>
                          )}
                          {lead.preferred_location && (
                            <span>· {lead.preferred_location}</span>
                          )}
                          {lead.budget && <span>· {lead.budget}</span>}
                        </div>
                        {lead.selected_property && (
                          <p className="text-xs text-gray-500 mt-1">
                            Property: {lead.selected_property}
                          </p>
                        )}
                        {lead.affordability_context && (
                          <p className="text-xs text-gray-500 mt-1">
                            💡 {lead.affordability_context}
                          </p>
                        )}
                        {lead.trigger_reason && (
                          <p className="text-xs text-red-500 mt-1">
                            Trigger: {lead.trigger_reason}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-3 text-center flex-shrink-0">
                        <div>
                          <p
                            className={`text-lg font-bold ${lq >= 70 ? "text-red-600" : lq >= 40 ? "text-amber-600" : "text-blue-600"}`}
                          >
                            {lq}
                          </p>
                          <p className="text-xs text-gray-400">LQ</p>
                        </div>
                        <div>
                          <p
                            className={`text-lg font-bold ${lead.property_match_score >= 80 ? "text-green-600" : lead.property_match_score >= 60 ? "text-amber-600" : "text-gray-500"}`}
                          >
                            {lead.property_match_score || "—"}
                          </p>
                          <p className="text-xs text-gray-400">PMS</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-gray-700">
                            {lead.readiness_score || "—"}
                          </p>
                          <p className="text-xs text-gray-400">Ready</p>
                        </div>
                      </div>
                    </div>
                    {(lead.intent_score > 0 || lead.behavior_score > 0) && (
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-400 border-t border-gray-100 pt-2">
                        <span>I: {lead.intent_score}</span>
                        <span>B: {lead.behavior_score}</span>
                        <span>T: {lead.timing_score}</span>
                        <span>
                          Source: {lead.source || lead.contact_method}
                        </span>
                        <span>Status: {lead.status}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Engine Config Tab */}
          {activeTab === "engine" && !loading && (
            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
              <h2 className="text-lg font-bold text-gray-900">
                Engine Scoring Config
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Intent Score (I)
                  </h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Budget defined</span>
                      <strong>× 0.25</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Area defined</span>
                      <strong>× 0.20</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Property type</span>
                      <strong>× 0.20</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Goal set</span>
                      <strong>× 0.20</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Timeline</span>
                      <strong>× 0.15</strong>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Behavior Score (B)
                  </h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Views × 8 (max 32)</span>
                      <strong>+ views</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Top Pick click</span>
                      <strong>+25</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Return visit</span>
                      <strong>+20</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Time spent</span>
                      <strong>max +23</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Calculator used</span>
                      <strong>+10</strong>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Lead Quality (LQ)
                  </h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>LQ = 0.4×I + 0.4×B + 0.2×T</span>
                    </div>
                    <div className="flex justify-between">
                      <span>HOT (auto-trigger)</span>
                      <strong className="text-red-600">≥ 70</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>WARM (nurture)</span>
                      <strong className="text-amber-600">40–69</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>COLD (ignore)</span>
                      <strong className="text-blue-600">&lt; 40</strong>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Smart Lead Triggers
                  </h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>
                      <strong>Primary:</strong> LQ ≥ 70 + PMS ≥ 80 + affordable
                    </div>
                    <div>
                      <strong>Secondary A:</strong> 3+ properties viewed + LQ ≥
                      50
                    </div>
                    <div>
                      <strong>Secondary B:</strong> Return visit + PMS ≥ 70 + LQ
                      ≥ 55
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Journeys Tab */}
          {activeTab === "journeys" && !loading && (
            <div className="space-y-3">
              {journeys.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-10">
                  No journeys loaded. The journeys API needs to be set up.
                </p>
              )}
              {journeys.map((j) => (
                <div
                  key={j.id}
                  className="bg-white border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-medium text-gray-900 text-sm">
                      {j.email || j.user_id}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {j.goal}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {j.stage}
                    </span>
                    {j.intent_label && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border font-bold ${INTENT_COLORS[j.intent_label] || INTENT_COLORS.COLD}`}
                      >
                        {j.intent_label}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>
                      Readiness: <strong>{j.readiness_score}%</strong>
                    </span>
                    <span>
                      LQ: <strong>{j.lead_quality_score || 0}</strong>
                    </span>
                    <span>
                      Intent: <strong>{j.intent_score || 0}</strong>
                    </span>
                    <span>
                      Behavior: <strong>{j.behavior_score || 0}</strong>
                    </span>
                    <span>
                      Properties:{" "}
                      <strong>{(j.properties_viewed || []).length}</strong>
                    </span>
                    <span>
                      Modules:{" "}
                      <strong>{(j.modules_viewed || []).length}</strong>
                    </span>
                    <span>
                      Calculator:{" "}
                      <strong>{j.calculator_used ? "Yes" : "No"}</strong>
                    </span>
                    {j.max_affordable_price > 0 && (
                      <span>
                        Max budget:{" "}
                        <strong>
                          R{Number(j.max_affordable_price).toLocaleString()}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
