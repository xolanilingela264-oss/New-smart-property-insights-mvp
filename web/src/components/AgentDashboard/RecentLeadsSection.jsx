import { STATUS_STYLES } from "./statusConstants";

export function RecentLeadsSection({ leads, onViewAll }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Recent Leads</h2>
        <button
          onClick={onViewAll}
          className="text-sm text-blue-600 font-medium hover:text-blue-700"
        >
          View All →
        </button>
      </div>
      {leads.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-6">
          No leads yet. They'll appear here once users contact you.
        </p>
      ) : (
        <div className="space-y-2">
          {leads.slice(0, 3).map((lead) => (
            <div
              key={lead.id}
              className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0"
            >
              <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-700 flex-shrink-0">
                {lead.full_name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">
                  {lead.full_name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {lead.selected_property ||
                    lead.interest_type ||
                    "General inquiry"}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[lead.status || "New"] || "bg-blue-100 text-blue-700"}`}
                >
                  {lead.status || "New"}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(lead.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
