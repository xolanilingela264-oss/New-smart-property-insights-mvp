import { useState } from "react";
import { formatSAPhone } from "@/utils/agentDashboardHelpers";
import { STATUS_STYLES, STATUS_OPTIONS } from "./statusConstants";
import { ContactMethodBadge } from "./ContactMethodBadge";

const INTENT_STYLES = {
  HOT: "bg-red-100 text-red-700 border-red-200 font-bold",
  WARM: "bg-amber-100 text-amber-700 border-amber-200 font-semibold",
  COLD: "bg-blue-50 text-blue-600 border-blue-100 font-medium",
};

const GOAL_EMOJI = {
  buying: "🏠",
  renting: "🔑",
  investing: "📈",
  selling: "🏷️",
  relocating: "🗺️",
  learning: "📚",
};

function readinessColor(score) {
  if (score >= 70) return "text-green-600 bg-green-50";
  if (score >= 40) return "text-amber-600 bg-amber-50";
  return "text-blue-600 bg-blue-50";
}

export function LeadCard({ lead, agentName, onStatusUpdate }) {
  const [updating, setUpdating] = useState(false);
  const [localStatus, setLocalStatus] = useState(lead.status || "New");

  const j = lead.journey;
  const lq = lead.lead_quality_score || 0;
  const pms = lead.property_match_score || 0;
  const intentLabel =
    lead.intent_label || (lq >= 70 ? "HOT" : lq >= 40 ? "WARM" : "COLD");
  const isSmartLead = lead.is_smart_lead;

  const behaviorSummary = (() => {
    if (!lead.behavior_summary) return null;
    if (typeof lead.behavior_summary === "object") return lead.behavior_summary;
    try {
      return JSON.parse(lead.behavior_summary);
    } catch {
      return null;
    }
  })();

  const phone = formatSAPhone(lead.phone || "");
  const whatsappMsg = encodeURIComponent(
    `Hi ${lead.full_name}, I saw your inquiry on Smart Property Insights and I'm here to help. Let's find you the right property. Thank you.`,
  );

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: lead.id, status: newStatus }),
      });
      if (res.ok) {
        setLocalStatus(newStatus);
        if (onStatusUpdate) onStatusUpdate(lead.id, newStatus);
      }
    } catch {
      setLocalStatus(newStatus); // optimistic fallback
    } finally {
      setUpdating(false);
    }
  };

  const displayGoal = lead.user_goal || j?.goal;
  const displayReadiness = lead.readiness_score || j?.readiness_score;

  return (
    <div
      className={`bg-white rounded-xl p-5 border transition-colors hover:border-gray-300 ${intentLabel === "HOT" ? "border-red-200 shadow-sm" : "border-gray-200"}`}
    >
      {/* HOT Lead Banner */}
      {intentLabel === "HOT" && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
          <span className="text-lg flex-shrink-0">🔥</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-red-700">
              HOT LEAD — High Intent & Strong Match
            </p>
            {lead.trigger_reason && (
              <p className="text-xs text-red-500 mt-0.5 truncate">
                {lead.trigger_reason}
              </p>
            )}
          </div>
          {isSmartLead && (
            <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full font-bold flex-shrink-0">
              AUTO
            </span>
          )}
        </div>
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h3 className="font-semibold text-gray-900">{lead.full_name}</h3>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[localStatus] || "bg-gray-100 text-gray-600"}`}
            >
              {localStatus}
            </span>
            {displayReadiness > 0 && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${readinessColor(displayReadiness)}`}
              >
                {displayReadiness}% ready
              </span>
            )}
            <ContactMethodBadge method={lead.contact_method} />
          </div>

          {/* Contact */}
          <div className="flex flex-wrap gap-3 mb-3">
            <a
              href={`tel:${lead.phone}`}
              className="text-xs text-gray-600 hover:text-blue-600 flex items-center gap-1"
            >
              📞 {lead.phone}
            </a>
            <a
              href={`mailto:${lead.email}`}
              className="text-xs text-gray-600 hover:text-blue-600 flex items-center gap-1"
            >
              ✉️ {lead.email}
            </a>
          </div>

          {/* Intelligence Scoring Panel */}
          {(lq > 0 || pms > 0) && (
            <div className="grid grid-cols-3 gap-2 mb-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-0.5">Lead Quality</p>
                <p
                  className={`text-xl font-bold ${lq >= 70 ? "text-red-600" : lq >= 40 ? "text-amber-600" : "text-blue-600"}`}
                >
                  {lq}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-1">Intent</p>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border ${INTENT_STYLES[intentLabel] || INTENT_STYLES.COLD}`}
                >
                  {intentLabel}
                </span>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-0.5">Match %</p>
                <p
                  className={`text-xl font-bold ${pms >= 80 ? "text-green-600" : pms >= 60 ? "text-amber-600" : "text-gray-500"}`}
                >
                  {pms > 0 ? pms : "—"}
                </p>
              </div>
            </div>
          )}

          {/* Score Breakdown */}
          {(lead.intent_score > 0 ||
            lead.behavior_score > 0 ||
            lead.timing_score > 0) && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-500">
                I: {lead.intent_score || 0}
              </span>
              <span className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-500">
                B: {lead.behavior_score || 0}
              </span>
              <span className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-500">
                T: {lead.timing_score || 0}
              </span>
            </div>
          )}

          {/* Details pills */}
          <div className="flex flex-wrap gap-2 mb-3">
            {(lead.selected_property || lead.interest_type) && (
              <span className="text-xs bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg">
                🏠 {lead.selected_property || lead.interest_type}
              </span>
            )}
            {lead.budget && (
              <span className="text-xs bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg">
                💰 {lead.budget}
              </span>
            )}
            {displayGoal && (
              <span className="text-xs bg-blue-50 border border-blue-200 px-2 py-1 rounded-lg text-blue-700">
                {GOAL_EMOJI[displayGoal] || "📋"} {displayGoal}
              </span>
            )}
            {lead.preferred_location && (
              <span className="text-xs bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg">
                📍 {lead.preferred_location}
              </span>
            )}
          </div>

          {lead.message && (
            <p className="text-xs text-gray-500 italic mb-3">
              "{lead.message}"
            </p>
          )}
          {lead.affordability_context && (
            <p className="text-xs text-gray-500 mb-3">
              💡 {lead.affordability_context}
            </p>
          )}

          {/* Behavior summary */}
          {behaviorSummary && (
            <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 mb-3 flex flex-wrap gap-3 text-xs text-gray-500">
              {behaviorSummary.propertiesViewed > 0 && (
                <span>👁 {behaviorSummary.propertiesViewed} viewed</span>
              )}
              {behaviorSummary.modulesCompleted > 0 && (
                <span>📚 {behaviorSummary.modulesCompleted} modules</span>
              )}
              {behaviorSummary.calculatorUsed && <span>🧮 Calc used</span>}
              {behaviorSummary.agentContacted && (
                <span>🤝 Agent contacted</span>
              )}
            </div>
          )}

          {/* Journey insight */}
          {j && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-3">
              <p className="text-xs font-semibold text-blue-800 mb-1.5">
                Journey Insight
              </p>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded-full">
                  Stage: {j.stage}
                </span>
                <span className="bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded-full">
                  Knowledge: {j.knowledge_score}%
                </span>
                {j.answers?.budget && (
                  <span className="bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded-full">
                    Budget: R{Number(j.answers.budget).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Status update */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500">Status:</span>
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                disabled={updating || localStatus === s}
                onClick={() => handleStatusChange(s)}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium border transition-colors ${localStatus === s ? "bg-gray-900 text-white border-gray-900" : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 flex-shrink-0">
          <a
            href={phone ? `https://wa.me/${phone}?text=${whatsappMsg}` : "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-green-500 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-green-600 transition-colors"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
            WhatsApp
          </a>
          <a
            href={`mailto:${lead.email}?subject=Your property inquiry&body=Hi ${lead.full_name},%0D%0A%0D%0AThank you for reaching out via Smart Property Insights.%0D%0A%0D%0ABest regards,%0D%0A${agentName}`}
            className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            Email
          </a>
          <p className="text-xs text-gray-400 text-center">
            {new Date(lead.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
