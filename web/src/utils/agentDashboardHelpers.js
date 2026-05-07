// Format SA phone numbers: 082xxxxxxx → +2782xxxxxxx
export function formatSAPhone(phone) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("27")) return digits;
  if (digits.startsWith("0")) return `27${digits.slice(1)}`;
  return `27${digits}`;
}

// Export leads as CSV — includes full SPI Lead Engine scoring
export function exportLeadsCSV(leads) {
  const headers = [
    "Date",
    "Name",
    "Email",
    "Phone",
    "Property",
    "Budget",
    "Location",
    "Contact Method",
    "Status",
    "User Goal",
    "Readiness Score",
    "Lead Quality (LQ)",
    "Match Score (PMS)",
    "Intent",
    "Intent Score",
    "Behavior Score",
    "Timing Score",
    "Smart Lead",
    "Trigger Reason",
    "Affordability",
    "Message",
    "Source",
  ];
  const rows = leads.map((l) => [
    new Date(l.created_at).toLocaleString(),
    l.full_name || "",
    l.email || "",
    l.phone || "",
    l.selected_property || l.interest_type || "General Inquiry",
    l.budget || "",
    l.preferred_location || "",
    l.contact_method || "form",
    l.status || "New",
    l.user_goal || l.journey?.goal || "",
    l.readiness_score || l.journey?.readiness_score || "",
    l.lead_quality_score || "",
    l.property_match_score || "",
    l.intent_label || "",
    l.intent_score || "",
    l.behavior_score || "",
    l.timing_score || "",
    l.is_smart_lead ? "Yes" : "No",
    l.trigger_reason || "",
    l.affordability_context || "",
    l.message || "",
    l.source || "",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `leads-${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
