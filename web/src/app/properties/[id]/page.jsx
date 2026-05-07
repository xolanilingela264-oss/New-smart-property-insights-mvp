"use client";

import { useEffect, useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";
import {
  calcPropertyMatchScore,
  getPmsLabel,
  shouldTriggerSmartLead,
} from "@/app/api/utils/scoring";

// Format SA phone numbers: 082xxxxxxx → +2782xxxxxxx
function formatSAPhone(phone) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("27")) return `+${digits}`;
  if (digits.startsWith("0")) return `+27${digits.slice(1)}`;
  return `+27${digits}`;
}

// Compute detailed affordability vs a listing price
function computeAffordability(listing, journey) {
  if (!journey || !journey.calculator_used) return null;
  const price = Number(listing.price) || 0;
  const goal = journey.goal;
  const answers = journey.answers || {};

  if (goal === "buying" || goal === "investing") {
    const budget = parseInt(answers.budget) || 0;
    const income = parseInt(answers.monthlyIncome) || 0;
    const expenses = parseInt(answers.monthlyExpenses) || 0;
    if (!budget && !income) return null;
    const safePayment = income > 0 ? (income - expenses) * 0.3 : 0;
    const mr = 0.115 / 12;
    const n = 240;
    const estLoan =
      safePayment > 0 ? safePayment * ((1 - Math.pow(1 + mr, -n)) / mr) : 0;
    const estBudget = budget || Math.round(estLoan);
    const estMonthly = price * 0.007;
    const canAfford = price <= estBudget;
    const comfortable = price <= estBudget * 0.85;
    return {
      canAfford,
      comfortable,
      price,
      estBudget,
      estMonthly,
      safePayment,
      goal,
    };
  }

  if (goal === "renting") {
    const income = parseInt(answers.monthlyIncome) || 0;
    const expenses = parseInt(answers.monthlyExpenses) || 0;
    if (!income) return null;
    const safeRent = (income - expenses) * 0.3;
    const maxRent = (income - expenses) * 0.4;
    const canAfford = price <= maxRent;
    const comfortable = price <= safeRent;
    return {
      canAfford,
      comfortable,
      price,
      safeRent: Math.round(safeRent),
      maxRent: Math.round(maxRent),
      goal,
    };
  }
  return null;
}

export default function PropertyDetailPage({ params }) {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [journey, setJourney] = useState(null);
  const [user, setUser] = useState(null);
  const [affordability, setAffordability] = useState(null);
  const [leadForm, setLeadForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    budget: "",
    message: "",
    interestType: "viewing",
  });
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);
  const [matchScore, setMatchScore] = useState(null);
  const smartLeadRef = useRef(false);
  const viewTrackedRef = useRef(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const cachedJourney = localStorage.getItem("journeyCache");
    if (cachedJourney) {
      try {
        setJourney(JSON.parse(cachedJourney));
      } catch {}
    }
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setUser(u);
        setLeadForm((prev) => ({
          ...prev,
          fullName: u.full_name || "",
          email: u.email || "",
        }));
        fetch(`/api/journey?email=${encodeURIComponent(u.email)}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.journey) {
              setJourney(d.journey);
              localStorage.setItem("journeyCache", JSON.stringify(d.journey));
            }
          })
          .catch(() => {});
      } catch {}
    }
    fetchListing();
  }, [params.id]);

  // Recompute affordability + PMS when journey or listing changes
  useEffect(() => {
    if (listing && journey) {
      setAffordability(computeAffordability(listing, journey));

      // Compute Property Match Score (client-side, instant)
      const j = {
        ...journey,
        answers:
          typeof journey.answers === "string"
            ? (() => {
                try {
                  return JSON.parse(journey.answers);
                } catch {
                  return {};
                }
              })()
            : journey.answers || {},
        actions_taken:
          typeof journey.actions_taken === "string"
            ? (() => {
                try {
                  return JSON.parse(journey.actions_taken);
                } catch {
                  return [];
                }
              })()
            : journey.actions_taken || [],
        modules_viewed: Array.isArray(journey.modules_viewed)
          ? journey.modules_viewed
          : [],
        properties_viewed: Array.isArray(journey.properties_viewed)
          ? journey.properties_viewed
          : [],
      };
      const pms = calcPropertyMatchScore(listing, j);
      const pmsLabel = getPmsLabel(pms);
      const maxPrice = parseFloat(j.max_affordable_price) || 0;
      const price = parseFloat(listing.price) || 0;
      const isAffordable = maxPrice === 0 || price <= maxPrice;
      setMatchScore({ pms, pmsLabel, isAffordable, maxPrice });

      // Fire smart lead in background — only once, no UI disruption
      if (!smartLeadRef.current && user?.email) {
        smartLeadRef.current = true;
        const lq = j.lead_quality_score || 0;
        const trigger = shouldTriggerSmartLead(lq, pms, isAffordable, j);
        if (trigger.trigger) {
          fetch("/api/leads/smart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email, listingId: listing.id }),
          }).catch(() => {});
        }
      }
    }
  }, [listing, journey]);

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/listings/${params.id}`);
      if (!response.ok) throw new Error("Failed to fetch listing");
      const data = await response.json();
      setListing(data.listing);
      if (!viewTrackedRef.current) {
        viewTrackedRef.current = true;
        // Increment listing view counter (all visitors)
        fetch(`/api/listings/${params.id}`, { method: "PATCH" }).catch(
          () => {},
        );
        // Track in user journey if logged in
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const u = JSON.parse(storedUser);
            fetch("/api/journey/track", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: u.email,
                action: "property_viewed",
                metadata: { propertyId: String(params.id) },
              }),
            }).catch(() => {});
          } catch {}
        }
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSubmit = async (e, contactMethod = "form") => {
    if (e) e.preventDefault();
    setLeadSubmitting(true);
    try {
      const j = journey;
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...leadForm,
          listingId: listing?.id || null,
          agentId: listing?.agent_id || null,
          selectedProperty: listing?.title || null,
          source: "property-detail",
          contactMethod,
          userGoal: j?.goal || null,
          readinessScore: j?.readiness_score || null,
          affordabilityContext: affordability
            ? `${affordability.canAfford ? "Can afford" : "Cannot afford"} - Price: R${Number(listing?.price).toLocaleString()}`
            : null,
        }),
      });
      if (!response.ok) throw new Error("Failed to submit inquiry");
      setLeadSuccess(true);
      if (user?.email) {
        fetch("/api/journey/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            action: "agent_contacted",
            metadata: { propertyId: String(listing?.id) },
          }),
        }).catch(() => {});
      }
      setTimeout(() => {
        setShowLeadForm(false);
        setLeadSuccess(false);
      }, 4000);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to submit. Please try again.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  // WhatsApp with SA number formatting and correct message template
  const getWhatsApp = (agentName) => {
    const rawPhone = listing?.agent_phone || "";
    const formattedPhone = formatSAPhone(rawPhone).replace("+", "");
    const name = agentName || listing?.agent_contact || "Agent";
    const text = encodeURIComponent(
      `Hi ${name}, I saw your listing on Smart Property Insights and I'm interested. Please share more details. Thank you.`,
    );
    return formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  };

  const handleWhatsAppClick = async () => {
    // Create lead record for WhatsApp contact
    if (user || leadForm.email) {
      const j = journey;
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: user?.full_name || leadForm.fullName || "WhatsApp Inquiry",
          phone: user?.phone || leadForm.phone || "—",
          email: user?.email || leadForm.email || "unknown@whatsapp",
          listingId: listing?.id || null,
          agentId: listing?.agent_id || null,
          selectedProperty: listing?.title || null,
          source: "whatsapp-click",
          contactMethod: "whatsapp",
          interestType: "WhatsApp Contact",
          userGoal: j?.goal || null,
          readinessScore: j?.readiness_score || null,
        }),
      }).catch(() => {});
      if (user?.email) {
        fetch("/api/journey/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            action: "agent_contacted",
            metadata: { propertyId: String(listing?.id) },
          }),
        }).catch(() => {});
      }
    }
  };

  const getCalcLink = () => {
    const map = {
      buying: "Check Bond Affordability",
      renting: "Check Rent Affordability",
      investing: "Calculate Investment Returns",
      selling: "Price Your Property",
      relocating: "Calculate Relocation Costs",
    };
    return {
      href: "/calculator",
      label: journey
        ? map[journey.goal] || "Use Calculator"
        : "Check Affordability",
    };
  };

  const calcLink = getCalcLink();
  const agentName = listing?.agent_contact?.split(" - ")[0] || "the agent";

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div
              className="inline-block w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full"
              style={{ animation: "spin 1s linear infinite" }}
            ></div>
            <p className="text-gray-500 mt-4">Loading property...</p>
          </div>
          <style
            jsx
            global
          >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    );
  }

  if (!listing) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Property Not Found
            </h1>
            <a href="/properties" className="text-blue-600 hover:text-blue-700">
              ← Back to Properties
            </a>
          </div>
        </div>
      </>
    );
  }

  // Parse images
  let images = [];
  if (listing.images) {
    const raw =
      typeof listing.images === "string"
        ? JSON.parse(listing.images)
        : listing.images;
    if (Array.isArray(raw) && raw.length > 0) images = raw;
  }
  if (images.length === 0 && listing.image_url)
    images = [{ url: listing.image_url, isMain: true }];
  const currentImage =
    images[currentImageIndex] || (images.length > 0 ? images[0] : null);

  const handlePrevImage = () =>
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  const handleNextImage = () =>
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));

  const readiness = journey?.readiness_score || 0;
  const readyToContact = readiness >= 40;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Image Gallery */}
        <section className="border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <a
              href="/properties"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Properties
            </a>
            <div className="relative group">
              <div className="h-72 md:h-[420px] bg-gray-100 rounded-2xl overflow-hidden">
                {currentImage ? (
                  <img
                    src={currentImage.url}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg
                      className="w-20 h-20 text-gray-300"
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
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 p-2.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                    aria-label="Previous"
                  >
                    <svg
                      className="w-5 h-5 text-gray-900"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 p-2.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                    aria-label="Next"
                  >
                    <svg
                      className="w-5 h-5 text-gray-900"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                  <div className="absolute bottom-4 right-4 bg-gray-900/70 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${idx === currentImageIndex ? "border-blue-600" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <img
                      src={img.url}
                      alt={`Photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Property Content */}
        <section className="bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid lg:grid-cols-3 gap-10">
              {/* Left: Details */}
              <div className="lg:col-span-2 space-y-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700 font-medium">
                      {listing.listing_type}
                    </span>
                    <span className="border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700 font-medium">
                      {listing.property_type}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${listing.availability_status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                    >
                      {listing.availability_status === "active"
                        ? "Available"
                        : listing.availability_status}
                    </span>
                    {/* PMS Match Badge */}
                    {matchScore?.pmsLabel && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          matchScore.pmsLabel.color === "red"
                            ? "bg-red-100 text-red-700 border border-red-200"
                            : matchScore.pmsLabel.color === "amber"
                              ? "bg-amber-100 text-amber-700 border border-amber-200"
                              : "bg-blue-100 text-blue-700 border border-blue-200"
                        }`}
                      >
                        {matchScore.pmsLabel.label}
                      </span>
                    )}
                    {listing.views > 0 && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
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
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        {listing.views} view{listing.views !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {listing.title}
                  </h1>
                  <p className="text-lg text-gray-500">{listing.location}</p>
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-600 pb-6 border-b border-gray-200">
                  {listing.bedrooms && (
                    <span>
                      <strong className="text-gray-900 text-lg">
                        {listing.bedrooms}
                      </strong>{" "}
                      Bed
                    </span>
                  )}
                  {listing.bathrooms && (
                    <span>
                      <strong className="text-gray-900 text-lg">
                        {listing.bathrooms}
                      </strong>{" "}
                      Bath
                    </span>
                  )}
                  {listing.parking > 0 && (
                    <span>
                      <strong className="text-gray-900 text-lg">
                        {listing.parking}
                      </strong>{" "}
                      Parking
                    </span>
                  )}
                </div>

                {/* Smart Engine Guidance — only show if maxAffordablePrice is known but no full affordability calc */}
                {matchScore && !affordability && journey && (
                  <div
                    className={`rounded-xl p-4 border ${
                      matchScore.isAffordable && matchScore.maxPrice > 0
                        ? "bg-green-50 border-green-200"
                        : matchScore.maxPrice > 0
                          ? "bg-red-50 border-red-200"
                          : "bg-blue-50 border-blue-100"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span>
                        {matchScore.isAffordable && matchScore.maxPrice > 0
                          ? "✅"
                          : matchScore.maxPrice > 0
                            ? "⚠️"
                            : "🧮"}
                      </span>
                      <p
                        className={`text-sm font-semibold ${
                          matchScore.isAffordable && matchScore.maxPrice > 0
                            ? "text-green-800"
                            : matchScore.maxPrice > 0
                              ? "text-red-800"
                              : "text-blue-800"
                        }`}
                      >
                        {matchScore.maxPrice > 0
                          ? matchScore.isAffordable
                            ? `You can afford this — within your R${matchScore.maxPrice.toLocaleString()} budget`
                            : `Above your budget — max R${matchScore.maxPrice.toLocaleString()} vs R${Number(listing.price).toLocaleString()}`
                          : "Check your affordability to see if this fits your budget"}
                      </p>
                    </div>
                    {matchScore.pms > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Match score: <strong>{matchScore.pms}%</strong> ·{" "}
                        {matchScore.pmsLabel?.label || "Based on your journey"}
                      </p>
                    )}
                    {!matchScore.isAffordable && matchScore.maxPrice > 0 && (
                      <div className="mt-2 flex gap-2">
                        <a
                          href="/properties"
                          className="text-xs text-red-700 border border-red-300 bg-red-100 px-3 py-1.5 rounded-lg font-semibold hover:bg-red-200"
                        >
                          Browse Cheaper →
                        </a>
                        <a
                          href="/calculator"
                          className="text-xs text-gray-600 border border-gray-200 bg-white px-3 py-1.5 rounded-lg font-semibold hover:bg-gray-50"
                        >
                          Recalculate
                        </a>
                      </div>
                    )}
                    {matchScore.isAffordable && matchScore.maxPrice > 0 && (
                      <button
                        onClick={() => setShowLeadForm(true)}
                        className="mt-2 text-xs bg-green-600 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-green-700"
                      >
                        Contact Agent →
                      </button>
                    )}
                    {matchScore.maxPrice === 0 && (
                      <a
                        href="/calculator"
                        className="mt-2 block text-xs text-blue-600 font-semibold hover:underline"
                      >
                        Use the calculator →
                      </a>
                    )}
                  </div>
                )}

                {/* ── Smart Affordability Panel ─────────────────────── */}
                {affordability && (
                  <div
                    className={`rounded-2xl p-5 border-2 ${affordability.canAfford ? (affordability.comfortable ? "bg-green-50 border-green-300" : "bg-amber-50 border-amber-300") : "bg-red-50 border-red-300"}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl flex-shrink-0">
                        {affordability.canAfford
                          ? affordability.comfortable
                            ? "✅"
                            : "🟡"
                          : "⚠️"}
                      </span>
                      <div className="flex-1">
                        <p
                          className={`font-bold text-base mb-1 ${affordability.canAfford ? (affordability.comfortable ? "text-green-800" : "text-amber-800") : "text-red-800"}`}
                        >
                          {affordability.canAfford
                            ? affordability.comfortable
                              ? "You can comfortably afford this property"
                              : "Within budget — a bit tight"
                            : "This property may be above your budget"}
                        </p>
                        {affordability.goal !== "renting" ? (
                          <div className="text-sm text-gray-700 space-y-1">
                            {affordability.estBudget > 0 && (
                              <p>
                                Your estimated budget:{" "}
                                <strong>
                                  R {affordability.estBudget.toLocaleString()}
                                </strong>
                              </p>
                            )}
                            <p>
                              This property:{" "}
                              <strong>
                                R {affordability.price.toLocaleString()}
                              </strong>
                            </p>
                            {affordability.estMonthly > 0 && (
                              <p>
                                Estimated monthly bond:{" "}
                                <strong>
                                  R{" "}
                                  {Math.round(
                                    affordability.estMonthly,
                                  ).toLocaleString()}
                                  /mo
                                </strong>
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="text-sm text-gray-700 space-y-1">
                            <p>
                              Comfortable rent budget:{" "}
                              <strong>
                                R {affordability.safeRent?.toLocaleString()}/mo
                              </strong>
                            </p>
                            <p>
                              This rental:{" "}
                              <strong>
                                R {affordability.price.toLocaleString()}/mo
                              </strong>
                            </p>
                          </div>
                        )}
                        {!affordability.canAfford && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <a
                              href="/properties"
                              className="text-xs text-red-700 border border-red-300 bg-red-100 px-3 py-1.5 rounded-lg font-semibold hover:bg-red-200 transition-colors"
                            >
                              Browse Cheaper Properties
                            </a>
                            <a
                              href="/calculator"
                              className="text-xs text-gray-700 border border-gray-300 bg-white px-3 py-1.5 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                            >
                              Recalculate Affordability
                            </a>
                          </div>
                        )}
                        {affordability.canAfford && (
                          <div className="mt-3">
                            <button
                              onClick={() => setShowLeadForm(true)}
                              className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                            >
                              Contact Agent →
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Next step banner */}
                <NextStepBanner compact />

                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-3">
                    About This Property
                  </h2>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                    {listing.full_description ||
                      listing.short_description ||
                      "No description available."}
                  </p>
                </div>

                {/* Journey guidance */}
                {journey && !affordability && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                    <p className="text-sm font-semibold text-blue-900 mb-1">
                      Your next step
                    </p>
                    <p className="text-sm text-blue-700 mb-3">
                      {journey.goal === "renting"
                        ? "Check if this rental fits your budget using our calculator."
                        : journey.goal === "buying"
                          ? "Check if this property fits your bond affordability."
                          : journey.goal === "investing"
                            ? "Calculate rental yield and ROI for this property."
                            : "Use our calculator to assess this property."}
                    </p>
                    <a
                      href={calcLink.href}
                      className="text-sm font-bold text-blue-700 hover:text-blue-900"
                    >
                      {calcLink.label} →
                    </a>
                  </div>
                )}
              </div>

              {/* Right: Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white border border-gray-200 rounded-2xl p-6 sticky top-6">
                  <div className="mb-5">
                    <p className="text-3xl font-bold text-gray-900">
                      R {Number(listing.price).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">
                      {listing.listing_type}
                    </p>
                  </div>

                  {/* Readiness gate */}
                  {journey && !readyToContact ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                      <p className="text-sm font-semibold text-amber-800 mb-1">
                        Build your readiness first
                      </p>
                      <p className="text-xs text-amber-700 mb-3">
                        Your readiness score is {readiness}%. Complete a few
                        more steps before contacting an agent.
                      </p>
                      <a
                        href="/my-journey"
                        className="block text-center bg-amber-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-amber-700 transition-colors"
                      >
                        View My Steps →
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-3 mb-5">
                      <button
                        onClick={() => setShowLeadForm(true)}
                        className="w-full bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                      >
                        📅 Book a Viewing
                      </button>
                      <a
                        href={getWhatsApp(agentName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWhatsAppClick}
                        className="w-full inline-flex items-center justify-center gap-2 bg-green-500 text-white px-5 py-3 rounded-xl font-semibold text-sm hover:bg-green-600 transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                        </svg>
                        WhatsApp Agent
                      </a>
                      <a
                        href={calcLink.href}
                        className="block w-full text-center bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
                      >
                        {calcLink.label}
                      </a>
                    </div>
                  )}

                  {listing.agent_contact && (
                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-400 mb-1">Listed by</p>
                      <p className="text-sm font-bold text-gray-900">
                        {listing.agent_contact}
                      </p>
                      {!listing.agent_id && (
                        <p className="text-xs text-blue-600 mt-1">
                          Private Seller
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Lead Form Modal */}
        {showLeadForm && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Book a Viewing
                </h2>
                <button
                  onClick={() => setShowLeadForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {leadSuccess ? (
                <div className="text-center py-6">
                  <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-green-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Inquiry Sent!
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    The agent will contact you soon.
                  </p>
                  <a
                    href={getWhatsApp(agentName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-600 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                    Also WhatsApp the agent
                  </a>
                </div>
              ) : (
                <form
                  onSubmit={(e) => handleLeadSubmit(e, "form")}
                  className="space-y-4"
                >
                  {[
                    {
                      label: "Full Name",
                      key: "fullName",
                      type: "text",
                      required: true,
                    },
                    {
                      label: "Phone",
                      key: "phone",
                      type: "tel",
                      required: true,
                    },
                    {
                      label: "Email",
                      key: "email",
                      type: "email",
                      required: true,
                    },
                    {
                      label: "Budget (optional)",
                      key: "budget",
                      type: "text",
                      required: false,
                    },
                  ].map(({ label, key, type, required }) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {label}
                      </label>
                      <input
                        type={type}
                        required={required}
                        value={leadForm[key]}
                        onChange={(e) =>
                          setLeadForm({ ...leadForm, [key]: e.target.value })
                        }
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Message (optional)
                    </label>
                    <textarea
                      rows={3}
                      value={leadForm.message}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, message: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="w-full bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {leadSubmitting ? "Sending…" : "Send Inquiry"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
