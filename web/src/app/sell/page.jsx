"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";

const PROPERTY_TYPES = [
  "House",
  "Apartment",
  "Townhouse",
  "Land",
  "Commercial",
  "Cluster",
];
const BEDROOM_OPTIONS = ["Studio", "1", "2", "3", "4", "5+"];
const BATHROOM_OPTIONS = ["1", "2", "3", "4+"];

export default function PrivateSellerPage() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1); // 1=basics, 2=details, 3=images, 4=done
  const [form, setForm] = useState({
    title: "",
    price: "",
    location: "",
    propertyType: "House",
    listingType: "For Sale",
    bedrooms: "",
    bathrooms: "",
    parking: "0",
    shortDescription: "",
    fullDescription: "",
    imageUrl: "",
    agentContact: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [listingId, setListingId] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      window.location.href = "/signin?redirect=/sell";
      return;
    }
    try {
      const u = JSON.parse(stored);
      setUser(u);
      setForm((p) => ({ ...p, agentContact: u.full_name || "" }));
    } catch {}
  }, []);

  const update = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      // We post as a private seller — no agentId, use null
      const payload = {
        title: form.title,
        price: parseFloat(form.price),
        location: form.location,
        propertyType: form.propertyType,
        listingType: form.listingType,
        bedrooms: form.bedrooms ? parseInt(form.bedrooms) : null,
        bathrooms: form.bathrooms ? parseInt(form.bathrooms) : null,
        parking: parseInt(form.parking) || 0,
        shortDescription: form.shortDescription,
        fullDescription: form.fullDescription,
        images: form.imageUrl ? [{ url: form.imageUrl, isMain: true }] : [],
        availabilityStatus: "active",
        agentContact: form.agentContact || user?.full_name || "",
        agentId: null,
      };

      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to publish listing");
      }

      const data = await res.json();
      setListingId(data.listing?.id);

      // Track agent_contacted + activity in journey (private selling = active)
      if (user?.email) {
        fetch("/api/journey/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            action: "agent_contacted",
            metadata: { privateSeller: true },
          }),
        }).catch(() => {});
      }

      setStep(4);
    } catch (e) {
      console.error(e);
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const stepValid = () => {
    if (step === 1)
      return (
        form.title.trim() &&
        form.price &&
        form.location.trim() &&
        form.propertyType
      );
    if (step === 2) return form.shortDescription.trim().length >= 20;
    if (step === 3) return true; // images optional
    return true;
  };

  const stepTitles = [
    "Basic Details",
    "Describe Your Property",
    "Photos",
    "Published!",
  ];

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div
            className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full"
            style={{ animation: "spin 0.9s linear infinite" }}
          ></div>
          <style
            jsx
            global
          >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    );
  }

  if (step === 4) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-green-600"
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
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Your listing is live!
            </h1>
            <p className="text-gray-500 mb-8">
              Your property has been published and is now visible to buyers on
              Smart Property Insights.
            </p>
            <div className="flex flex-col gap-3">
              {listingId && (
                <a
                  href={`/properties/${listingId}`}
                  className="bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  View My Listing →
                </a>
              )}
              <a
                href="/properties"
                className="bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Browse All Properties
              </a>
              <a
                href="/my-journey"
                className="text-blue-600 font-medium text-sm hover:text-blue-700 py-2"
              >
                View My Dashboard
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <span>🏷️</span> Sell Without an Agent
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              List Your Property
            </h1>
            <p className="text-gray-500">
              Publish your listing in under 3 minutes. Free and instant.
            </p>
          </div>

          {/* Step Progress */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    s < step
                      ? "bg-blue-600 text-white"
                      : s === step
                        ? "bg-blue-600 text-white ring-2 ring-blue-200"
                        : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {s < step ? "✓" : s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${s < step ? "bg-blue-600" : "bg-gray-200"}`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {stepTitles[step - 1]}
            </h2>

            {/* STEP 1: Basic Details */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Property Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Spacious 3-bedroom home in Sandton"
                    value={form.title}
                    onChange={(e) => update("title", e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Asking Price (R) *
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 850000"
                      value={form.price}
                      onChange={(e) => update("price", e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Listing Type
                    </label>
                    <select
                      value={form.listingType}
                      onChange={(e) => update("listingType", e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="For Sale">For Sale</option>
                      <option value="For Rent">For Rent</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Location *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sandton, Johannesburg"
                    value={form.location}
                    onChange={(e) => update("location", e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Property Type *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {PROPERTY_TYPES.map((pt) => (
                      <button
                        key={pt}
                        onClick={() => update("propertyType", pt)}
                        className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all ${form.propertyType === pt ? "border-blue-500 bg-blue-50 text-blue-900" : "border-gray-200 text-gray-700 hover:border-gray-300"}`}
                      >
                        {pt}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Bedrooms
                    </label>
                    <select
                      value={form.bedrooms}
                      onChange={(e) => update("bedrooms", e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-</option>
                      {BEDROOM_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Bathrooms
                    </label>
                    <select
                      value={form.bathrooms}
                      onChange={(e) => update("bathrooms", e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-</option>
                      {BATHROOM_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Parking Bays
                    </label>
                    <select
                      value={form.parking}
                      onChange={(e) => update("parking", e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {["0", "1", "2", "3", "4+"].map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Description */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Short Summary *{" "}
                    <span className="text-gray-400 font-normal">
                      (shown in listings)
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Beautiful family home in quiet area near top schools"
                    value={form.shortDescription}
                    onChange={(e) => update("shortDescription", e.target.value)}
                    maxLength={160}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {form.shortDescription.length}/160 characters
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Full Description{" "}
                    <span className="text-gray-400 font-normal">
                      (shown on property page)
                    </span>
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Describe the property in detail — features, condition, nearby amenities, what makes it special…"
                    value={form.fullDescription}
                    onChange={(e) => update("fullDescription", e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Your Contact Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. John Smith"
                    value={form.agentContact}
                    onChange={(e) => update("agentContact", e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Shown as "Listed by [name]" on your property page
                  </p>
                </div>
              </div>
            )}

            {/* STEP 3: Images */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
                  <strong>Tip:</strong> Listings with photos get 3× more
                  inquiries. Upload your image to a free service like{" "}
                  <a
                    href="https://imgbb.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    imgbb.com
                  </a>
                  , then paste the link below.
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Main Photo URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/your-photo.jpg"
                    value={form.imageUrl}
                    onChange={(e) => update("imageUrl", e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {form.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-gray-200 h-48">
                    <img
                      src={form.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                )}
                <p className="text-sm text-gray-500">
                  You can skip this and add a photo later by contacting us.
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 mt-8">
              {step > 1 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  ← Back
                </button>
              )}
              {step < 3 ? (
                <button
                  onClick={() => stepValid() && setStep(step + 1)}
                  disabled={!stepValid()}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-colors ${stepValid() ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
                >
                  Continue →
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {submitting ? "Publishing…" : "Publish My Listing →"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
