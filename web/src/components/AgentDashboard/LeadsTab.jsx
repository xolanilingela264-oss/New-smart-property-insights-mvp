import { Spinner } from "./Spinner";
import { LeadCard } from "./LeadCard";
import { STATUS_OPTIONS } from "./statusConstants";
import { exportLeadsCSV } from "@/utils/agentDashboardHelpers";

export function LeadsTab({
  leads,
  loading,
  agentName,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  onLeadStatusUpdate,
}) {
  // Sort by LQ score descending (HOT leads first), then by date
  const sortedLeads = [...leads].sort((a, b) => {
    const lqDiff = (b.lead_quality_score || 0) - (a.lead_quality_score || 0);
    if (lqDiff !== 0) return lqDiff;
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const filteredLeads =
    statusFilter === "All"
      ? sortedLeads
      : sortedLeads.filter((l) => (l.status || "New") === statusFilter);

  // Intelligence counts
  const hotCount = leads.filter(
    (l) =>
      (l.intent_label || "") === "HOT" || (l.lead_quality_score || 0) >= 70,
  ).length;
  const warmCount = leads.filter((l) => {
    const lq = l.lead_quality_score || 0;
    return (
      ((l.intent_label || "") === "WARM" || (lq >= 40 && lq < 70)) &&
      (l.intent_label || "") !== "HOT"
    );
  }).length;
  const smartLeadCount = leads.filter((l) => l.is_smart_lead).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Your Leads</h2>
          <p className="text-sm text-gray-500">
            Sorted by Lead Quality · Full journey context
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => leads.length > 0 && exportLeadsCSV(leads)}
            className="flex items-center gap-2 text-sm bg-green-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-green-700 transition-colors"
          >
            📊 Export CSV
          </button>
          <button
            onClick={onRefresh}
            className="flex items-center gap-2 text-sm text-gray-600 bg-white border border-gray-200 px-3 py-2 rounded-xl hover:bg-gray-50"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Intelligence summary */}
      {leads.length > 0 && (hotCount > 0 || smartLeadCount > 0) && (
        <div className="grid grid-cols-3 gap-3 p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl">
          <div className="text-center">
            <p className="text-lg font-bold text-red-600">{hotCount}</p>
            <p className="text-xs text-gray-500">🔥 HOT leads</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-amber-600">{warmCount}</p>
            <p className="text-xs text-gray-500">🌡️ WARM leads</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-blue-600">{smartLeadCount}</p>
            <p className="text-xs text-gray-500">⚡ Auto-triggered</p>
          </div>
        </div>
      )}

      {leads.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {["All", ...STATUS_OPTIONS].map((s) => {
            const count =
              s === "All"
                ? leads.length
                : leads.filter((l) => (l.status || "New") === s).length;
            return (
              <button
                key={s}
                onClick={() => onStatusFilterChange(s)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${statusFilter === s ? "bg-gray-900 text-white border-gray-900" : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"}`}
              >
                {s} ({count})
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16">
          <Spinner size={10} />
          <p className="text-gray-500 mt-4">Loading leads…</p>
        </div>
      ) : leads.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            👤
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No leads yet
          </h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            When users contact you or book viewings, their details will appear
            here with full journey context and intelligence scoring.
          </p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
          <p className="text-gray-500 text-sm">
            No leads with status "{statusFilter}"
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              agentName={agentName}
              onStatusUpdate={onLeadStatusUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
