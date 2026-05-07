"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";
import { calcPropertyMatchScore, getPmsLabel } from "@/app/api/utils/scoring";

// Compute affordability badge for a listing based on journey data
function getAffordabilityBadge(listing, journey) {
  if (!journey) return null;
  const goal = journey.goal;
  const answers = journey.answers || {};
  const price = Number(listing.price) || 0;

  if (goal === "buying" || goal === "investing") {
    const budget = parseInt(answers.budget) || 0;
    if (!budget) return null;
    if (price <= budget) return { label: "Within budget", color: "green" };
    if (price <= budget * 1.3)
      return { label: "Slightly above budget", color: "amber" };
    return { label: "Above budget", color: "red" };
  }

  if (goal === "renting") {
    const income = parseInt(answers.monthlyIncome) || 0;
    const expenses = parseInt(answers.monthlyExpenses) || 0;
    if (!income) return null;
    const safeRent = (income - expenses) * 0.3;
    const maxRent = (income - expenses) * 0.4;
    if (price <= safeRent)
      return { label: "Comfortably affordable", color: "green" };
    if (price <= maxRent) return { label: "Manageable", color: "amber" };
    return { label: "May be too high", color: "red" };
  }
  return null;
}

function enrichJourneyFromCache(raw) {
  if (!raw) return null;
  try {
    return {
      ...raw,
      answers:
        typeof raw.answers === "string"
          ? JSON.parse(raw.answers)
          : raw.answers || {},
      actions_taken:
        typeof raw.actions_taken === "string"
          ? JSON.parse(raw.actions_taken)
          : raw.actions_taken || [],
      modules_viewed: Array.isArray(raw.modules_viewed)
        ? raw.modules_viewed
        : [],
      properties_viewed: Array.isArray(raw.properties_viewed)
        ? raw.properties_viewed
        : [],
    };
  } catch {
    return raw;
  }
}

export default function PropertiesPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [journey, setJourney] = useState(null);
  const [journeyBanner, setJourneyBanner] = useState(null);
  const [filters, setFilters] = useState({
    location: "",
    propertyType: "",
    listingType: "",
  });

  useEffect(() => {
    // Read URL params first (e.g. from calculator CTAs)
    const urlParams = new URLSearchParams(window.location.search);
    const urlListingType = urlParams.get("listingType") || "";

    // Load journey from localStorage cache then API
    const storedUser = localStorage.getItem("user");
    const cachedJourney = localStorage.getItem("journeyCache");

    let prefilledFilters = {
      location: "",
      propertyType: "",
      listingType: urlListingType,
    };
    let bannerMsg = null;

    if (cachedJourney) {
      try {
        const j = JSON.parse(cachedJourney);
        setJourney(j);
        const a = j.answers || {};
        // Pre-fill location
        const loc = a.preferredArea || a.destination || a.area || "";
        if (loc) prefilledFilters.location = loc;
        // Pre-fill listing type based on goal
        if (!urlListingType) {
          if (j.goal === "renting") prefilledFilters.listingType = "For Rent";
          else if (j.goal === "buying" || j.goal === "investing")
            prefilledFilters.listingType = "For Sale";
        }
        bannerMsg = `Filtered for your ${j.goal} journey${loc ? ` in ${loc}` : ""}`;
      } catch {}
    }

    setFilters(prefilledFilters);
    if (bannerMsg) setJourneyBanner(bannerMsg);

    // Fetch fresh journey from API if user is logged in
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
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

    // Fetch listings after filters are set
    fetchListingsWithFilters(prefilledFilters);
  }, []);

  const fetchListingsWithFilters = async (appliedFilters) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (appliedFilters.location)
        params.append("location", appliedFilters.location);
      if (appliedFilters.propertyType)
        params.append("propertyType", appliedFilters.propertyType);
      if (appliedFilters.listingType)
        params.append("listingType", appliedFilters.listingType);
      const response = await fetch(`/api/listings?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch listings");
      const data = await response.json();
      setListings(data.listings || []);
    } catch (error) {
      console.error("Error fetching listings:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchListings = () => fetchListingsWithFilters(filters);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    setJourneyBanner(null);
    fetchListingsWithFilters(filters);
  };

  const BADGE_COLORS = {
    green: "bg-green-100 text-green-700 border-green-200",
    amber: "bg-amber-100 text-amber-700 border-amber-200",
    red: "bg-red-100 text-red-700 border-red-200",
  };

  // Score & sort listings by PMS when journey is available
  const enrichedListings = (() => {
    const j = enrichJourneyFromCache(journey);
    if (!j) return listings;
    return listings
      .map((listing) => {
        const pms = calcPropertyMatchScore(listing, j);
        const pmsLabel = getPmsLabel(pms);
        return { ...listing, pms, pmsLabel };
      })
      .sort((a, b) => (b.pms || 0) - (a.pms || 0));
  })();

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        {/* Header */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-4">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                Property Listings
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight mb-3">
                Browse Available Properties
              </h1>
              <p className="text-gray-500">
                Explore listings from trusted agents and find your perfect
                property
              </p>
            </div>
          </div>
        </section>

        {/* NextStep Banner */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <NextStepBanner compact />
        </div>

        {/* Journey banner */}
        {journeyBanner && (
          <div className="bg-blue-50 border-b border-blue-100 px-4 py-2">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <span>🔗</span>
                <span>
                  <strong>Journey-filtered:</strong> {journeyBanner}
                </span>
              </div>
              <button
                onClick={() => {
                  setJourneyBanner(null);
                  setFilters({
                    location: "",
                    propertyType: "",
                    listingType: "",
                  });
                  fetchListingsWithFilters({
                    location: "",
                    propertyType: "",
                    listingType: "",
                  });
                }}
                className="text-xs text-blue-600 hover:text-blue-800 underline"
              >
                Clear filter
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Location"
                value={filters.location}
                onChange={(e) => handleFilterChange("location", e.target.value)}
                className="col-span-2 md:col-span-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <select
                value={filters.propertyType}
                onChange={(e) =>
                  handleFilterChange("propertyType", e.target.value)
                }
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">All Property Types</option>
                <option value="House">House</option>
                <option value="Apartment">Apartment</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Land">Land</option>
              </select>
              <select
                value={filters.listingType}
                onChange={(e) =>
                  handleFilterChange("listingType", e.target.value)
                }
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">All Listing Types</option>
                <option value="For Sale">For Sale</option>
                <option value="For Rent">For Rent</option>
              </select>
              <button
                onClick={applyFilters}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </section>

        {/* Listings */}
        <section className="bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {loading ? (
              <div className="text-center py-12">
                <div
                  className="inline-block w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full"
                  style={{ animation: "spin 1s linear infinite" }}
                ></div>
                <p className="text-gray-500 mt-4">Loading properties...</p>
                <style
                  jsx
                  global
                >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-16">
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
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Properties Found
                </h3>
                <p className="text-gray-500 mb-6">
                  No properties match your search. Try adjusting your filters.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href="/find-agents"
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Connect with an Agent →
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    {enrichedListings.length}{" "}
                    {enrichedListings.length === 1 ? "property" : "properties"}{" "}
                    found
                    {journey && (
                      <span className="ml-2 text-blue-600 font-medium">
                        · sorted by match
                      </span>
                    )}
                  </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {enrichedListings.map((listing) => {
                    const badge = getAffordabilityBadge(listing, journey);
                    const pmsBadge = listing.pmsLabel;
                    return (
                      <a
                        key={listing.id}
                        href={`/properties/${listing.id}`}
                        className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all block"
                      >
                        {/* Image container */}
                        <div className="h-48 bg-gray-100 relative">
                          {listing.image_url ? (
                            <img
                              src={listing.image_url}
                              alt={listing.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl text-gray-200">
                              🏠
                            </div>
                          )}
                          {/* Show PMS badge if available, otherwise affordability badge */}
                          {pmsBadge ? (
                            <div
                              className={`absolute top-2 left-2 border text-xs font-bold px-2.5 py-1 rounded-full ${
                                pmsBadge.color === "red"
                                  ? "bg-red-100 text-red-700 border-red-200"
                                  : pmsBadge.color === "amber"
                                    ? "bg-amber-100 text-amber-700 border-amber-200"
                                    : "bg-blue-100 text-blue-700 border-blue-200"
                              }`}
                            >
                              {pmsBadge.label}
                            </div>
                          ) : badge ? (
                            <div
                              className={`absolute top-2 left-2 border text-xs font-semibold px-2.5 py-1 rounded-full ${BADGE_COLORS[badge.color]}`}
                            >
                              {badge.label}
                            </div>
                          ) : null}
                        </div>
                        <div className="p-5">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-xs text-gray-700 font-medium">
                              {listing.listing_type}
                            </span>
                            {listing.property_type && (
                              <span className="bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-xs text-gray-700 font-medium">
                                {listing.property_type}
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-semibold text-gray-900 mb-1 leading-snug line-clamp-2">
                            {listing.title}
                          </h3>
                          <p className="text-sm text-gray-500 mb-2">
                            {listing.location}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                            {listing.bedrooms && (
                              <span>{listing.bedrooms} bed</span>
                            )}
                            {listing.bathrooms && (
                              <span>{listing.bathrooms} bath</span>
                            )}
                            {listing.parking > 0 && (
                              <span>{listing.parking} parking</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-lg font-bold text-gray-900">
                              R {Number(listing.price).toLocaleString()}
                            </p>
                            {listing.pms > 0 && !pmsBadge && (
                              <span className="text-xs text-gray-400">
                                {listing.pms}% match
                              </span>
                            )}
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
