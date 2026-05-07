"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";

// Format SA phone numbers for WhatsApp
function formatSAPhone(phone) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("27")) return digits;
  if (digits.startsWith("0")) return `27${digits.slice(1)}`;
  return `27${digits}`;
}

export default function FindAgentsPage() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [agentListings, setAgentListings] = useState({});
  const [expandedAgent, setExpandedAgent] = useState(null);
  const [loadingListings, setLoadingListings] = useState({});
  const [user, setUser] = useState(null);
  const [journey, setJourney] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {}
    }
    const cached = localStorage.getItem("journeyCache");
    if (cached) {
      try {
        setJourney(JSON.parse(cached));
      } catch {}
    }
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const res = await fetch("/api/agents");
      if (!res.ok) throw new Error("Failed to fetch agents");
      const data = await res.json();
      setAgents(data.agents || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAgentListings = async (agentId) => {
    if (expandedAgent === agentId) {
      setExpandedAgent(null);
      return;
    }
    setExpandedAgent(agentId);
    if (agentListings[agentId]) return;
    setLoadingListings((p) => ({ ...p, [agentId]: true }));
    try {
      const res = await fetch(`/api/listings?agentId=${agentId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAgentListings((p) => ({ ...p, [agentId]: data.listings || [] }));
    } catch {
      setAgentListings((p) => ({ ...p, [agentId]: [] }));
    } finally {
      setLoadingListings((p) => ({ ...p, [agentId]: false }));
    }
  };

  const createLead = async (agent, contactMethod) => {
    if (!user) return;
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentId: agent.id,
        fullName: user.full_name || "Unknown",
        phone: user.phone || "—",
        email: user.email || "unknown",
        source: "find-agents",
        contactMethod,
        interestType: "General Inquiry",
        userGoal: journey?.goal || null,
        readinessScore: journey?.readiness_score || null,
      }),
    }).catch(() => {});
    if (user?.email) {
      fetch("/api/journey/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          action: "agent_contacted",
          metadata: { agentId: String(agent.id) },
        }),
      }).catch(() => {});
    }
  };

  const handleContactAgent = (agent) => {
    createLead(agent, "email");
    window.location.href = `mailto:${agent.email}?subject=Property Enquiry via Smart Property Insights`;
  };

  const getWhatsApp = (agent) => {
    const phone = formatSAPhone(agent.phone || "");
    const msg = encodeURIComponent(
      `Hi ${agent.full_name}, I saw your profile on Smart Property Insights and I'm interested in your listings. Please share more details. Thank you.`,
    );
    return phone ? `https://wa.me/${phone}?text=${msg}` : null;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div
              className="inline-block w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full"
              style={{ animation: "spin 0.9s linear infinite" }}
            ></div>
            <p className="text-gray-500 mt-4 text-sm">Loading agents…</p>
          </div>
          <style
            jsx
            global
          >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Header */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-5">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                Verified Property Agents
              </div>
              <h1 className="text-4xl font-semibold text-gray-900 tracking-tight mb-3">
                Find a Trusted Agent
              </h1>
              <p className="text-lg text-gray-500 max-w-xl mx-auto">
                Browse our network of verified property professionals. View
                their active listings, contact them directly, and take the next
                step in your property journey.
              </p>
            </div>
          </div>
        </section>

        {/* Journey Banner */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <NextStepBanner compact />
        </div>

        {/* Agent List */}
        <section className="bg-gray-50 py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            {agents.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No agents yet
                </h3>
                <p className="text-gray-500 text-sm mb-6">
                  Agents will appear here once they create an account.
                </p>
                <a
                  href="/for-agents"
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors text-sm"
                >
                  Are you an agent? Join us →
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
                  >
                    {/* Agent Header */}
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        {/* Avatar + Info */}
                        <div className="flex items-center gap-5">
                          <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl font-bold text-blue-700">
                              {agent.full_name?.[0]?.toUpperCase() || "A"}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900">
                              {agent.full_name}
                            </h3>
                            {agent.agency_name && (
                              <p className="text-sm text-blue-600 font-medium">
                                {agent.agency_name}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-3 mt-2">
                              {agent.phone && (
                                <a
                                  href={`tel:${agent.phone}`}
                                  className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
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
                                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                    />
                                  </svg>
                                  {agent.phone}
                                </a>
                              )}
                              <span className="flex items-center gap-1.5 text-sm text-gray-600">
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
                                {agent.email}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                          <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                            {agent.listing_count || 0} listing
                            {agent.listing_count !== 1 ? "s" : ""}
                          </span>
                          {getWhatsApp(agent) && (
                            <a
                              href={getWhatsApp(agent)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => createLead(agent, "whatsapp")}
                              className="flex items-center gap-1.5 bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-600 transition-colors"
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
                          )}
                          <button
                            onClick={() => handleContactAgent(agent)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                          >
                            Email Agent
                          </button>
                          {(agent.listing_count || 0) > 0 && (
                            <button
                              onClick={() => toggleAgentListings(agent.id)}
                              className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors flex items-center gap-1"
                            >
                              {expandedAgent === agent.id ? "Hide" : "View"}{" "}
                              Listings
                              <svg
                                className={`w-4 h-4 transition-transform ${expandedAgent === agent.id ? "rotate-180" : ""}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Agent Listings (expandable) */}
                    {expandedAgent === agent.id && (
                      <div className="border-t border-gray-100 bg-gray-50 p-6">
                        {loadingListings[agent.id] ? (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div
                              className="w-4 h-4 border-2 border-gray-200 border-t-blue-600 rounded-full"
                              style={{ animation: "spin 0.9s linear infinite" }}
                            ></div>
                            Loading listings…
                          </div>
                        ) : (agentListings[agent.id] || []).length === 0 ? (
                          <p className="text-sm text-gray-500">
                            No active listings from this agent.
                          </p>
                        ) : (
                          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {(agentListings[agent.id] || []).map((listing) => (
                              <a
                                key={listing.id}
                                href={`/properties/${listing.id}`}
                                className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-blue-300 transition-colors block"
                              >
                                <div className="h-36 bg-gray-100">
                                  {listing.image_url ? (
                                    <img
                                      src={listing.image_url}
                                      alt={listing.title}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <svg
                                        className="w-10 h-10 text-gray-300"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={1.5}
                                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                                        />
                                      </svg>
                                    </div>
                                  )}
                                </div>
                                <div className="p-4">
                                  <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 font-medium">
                                    {listing.listing_type}
                                  </span>
                                  <h4 className="text-sm font-semibold text-gray-900 mt-2 mb-1 line-clamp-1">
                                    {listing.title}
                                  </h4>
                                  <p className="text-xs text-gray-500 mb-2">
                                    {listing.location}
                                  </p>
                                  <p className="text-base font-semibold text-gray-900">
                                    R {Number(listing.price).toLocaleString()}
                                  </p>
                                </div>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA for agents */}
        <section className="bg-white border-t border-gray-200 py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              Are you a property agent?
            </h2>
            <p className="text-gray-500 mb-6">
              Create your free agent profile and list your properties on Smart
              Property Insights.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/agent/signup"
                className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                Create Agent Account
              </a>
              <a
                href="/agent/signin"
                className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Agent Sign In
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
