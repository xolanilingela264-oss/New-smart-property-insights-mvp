"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";

export default function HomePage() {
  const [featuredListings, setFeaturedListings] = useState([]);
  const [user, setUser] = useState(null);
  const [journey, setJourney] = useState(null);
  const [showJourneyModal, setShowJourneyModal] = useState(false);

  useEffect(() => {
    // Load user from localStorage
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

    fetch("/api/listings?status=active")
      .then((res) => res.json())
      .then((data) => {
        setFeaturedListings(data.listings?.slice(0, 3) || []);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleStartJourney = () => {
    if (user) {
      setShowJourneyModal(true);
    } else {
      window.location.href = "/signup";
    }
  };

  const hasJourney = !!journey?.goal;
  const firstName = user?.full_name?.split(" ")[0] || "there";

  // Fixed module links using exact module IDs
  const featuredTopics = [
    {
      title: "What is a home loan?",
      type: "free",
      link: "/education/first-time-buyers/what-is-home-loan",
    },
    {
      title: "Hidden costs people forget",
      type: "free",
      link: "/education/first-time-buyers/hidden-costs",
    },
    {
      title: "Renting vs buying",
      type: "free",
      link: "/education/first-time-buyers/renting-vs-buying",
    },
    {
      title: "How property can make you money",
      type: "free",
      link: "/education/investors/how-property-makes-money",
    },
    {
      title: "Questions to ask before viewing",
      type: "free",
      link: "/education/first-time-buyers/questions-before-viewing",
    },
    {
      title: "How to spot a good property deal",
      type: "free",
      link: "/education/investors/how-to-spot-good-deal",
    },
  ];

  return (
    <>
      <Navbar />

      {/* Journey Modal — strict CTA control per user state */}
      {showJourneyModal && user && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4"
          onClick={() => setShowJourneyModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {!hasJourney ? (
              /* ── New user who hasn't selected a goal yet ── */
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">👋</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome, {firstName}!
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Let's set up your personalised property journey. It only
                    takes 2 minutes.
                  </p>
                </div>
                {/* SINGLE CTA — no goal yet */}
                <a
                  href="/journey-tracker"
                  className="block w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold text-center hover:bg-blue-700 transition-colors"
                >
                  Choose Your Goal →
                </a>
                <button
                  onClick={() => setShowJourneyModal(false)}
                  className="w-full text-gray-400 text-sm py-2 mt-3 hover:text-gray-600 transition-colors"
                >
                  Not now
                </button>
              </>
            ) : (
              /* ── Returning user with an existing journey ── */
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">👋</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome back, {firstName}!
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Continue your {journey.goal} journey or switch to a
                    different goal.
                  </p>
                </div>
                {/* TWO CTAs for returning user with active journey */}
                <div className="flex flex-col gap-3">
                  <a
                    href="/my-journey"
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-center hover:bg-blue-700 transition-colors"
                  >
                    View My Dashboard →
                  </a>
                  <a
                    href="/journey-tracker"
                    className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold text-center hover:bg-gray-50 transition-colors"
                  >
                    Update My Goal
                  </a>
                </div>
                <button
                  onClick={() => setShowJourneyModal(false)}
                  className="w-full text-gray-400 text-sm py-2 mt-3 hover:text-gray-600 transition-colors"
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="min-h-screen bg-white font-inter">
        {/* Hero Section */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium mb-6">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                  South Africa's Property Education Platform
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight mb-4 leading-tight">
                  Invest Smarter.
                  <br className="hidden lg:block" /> Know Before You Buy.
                </h1>
                <p className="text-lg text-gray-500 mb-8 leading-relaxed">
                  Learn property the simple way. Avoid mistakes. Make smarter
                  decisions with a personalised journey.
                </p>
                <div className="flex flex-wrap gap-3 mb-6">
                  <button
                    onClick={handleStartJourney}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Start Your Journey →
                  </button>
                  <a
                    href="/properties"
                    className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-xl font-semibold hover:border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    Browse Properties
                  </a>
                </div>
                <NextStepBanner compact />
                <p className="text-sm text-gray-400 mt-4">
                  For first-time buyers, renters, sellers and investors — all in
                  one place.
                </p>
              </div>
              {/* Hero right — property stats card */}
              <div className="hidden lg:block">
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-5">
                    What you can do here
                  </p>
                  <div className="space-y-4">
                    {[
                      {
                        icon: "🎓",
                        title: "Learn property basics",
                        desc: "Simple modules for every goal",
                      },
                      {
                        icon: "🧮",
                        title: "Calculate affordability",
                        desc: "Bond, rent, ROI calculators",
                      },
                      {
                        icon: "🏠",
                        title: "Browse real listings",
                        desc: "Properties from trusted agents",
                      },
                      {
                        icon: "🤝",
                        title: "Connect with agents",
                        desc: "Get expert help when ready",
                      },
                      {
                        icon: "📊",
                        title: "Track your journey",
                        desc: "See your readiness score grow",
                      },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <span className="text-xl flex-shrink-0">
                          {item.icon}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {user && (
                    <div className="mt-6 pt-5 border-t border-gray-200">
                      <p className="text-sm text-blue-600 font-semibold">
                        Welcome back, {user.full_name?.split(" ")[0]}! 👋
                      </p>
                      <a
                        href="/my-journey"
                        className="mt-2 block text-xs text-gray-500 hover:text-blue-600"
                      >
                        View your dashboard →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How This Platform Helps You */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="text-center mb-10">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-3">
                How This Platform Helps You
              </h2>
              <p className="text-gray-500">
                Everything you need to make smarter property decisions
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  title: "Learn Property Basics",
                  desc: "Understand property in simple language, even if you are completely new.",
                  icon: "📚",
                },
                {
                  title: "Avoid Costly Mistakes",
                  desc: "Learn the mistakes people make in real life and how to avoid them.",
                  icon: "🛡️",
                },
                {
                  title: "Discover Money-Making Opportunities",
                  desc: "Explore how property can build income and long-term wealth.",
                  icon: "💰",
                },
                {
                  title: "Get Expert Help",
                  desc: "Calculate affordability, browse listings, and connect with agents.",
                  icon: "🤝",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-colors"
                >
                  <p className="text-2xl mb-3">{item.icon}</p>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Who This Platform Is For */}
        <section className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="text-center mb-10">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-3">
                Who This Platform Is For
              </h2>
              <p className="text-gray-500">
                Tailored guidance for every property journey
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  title: "First-Time Buyers",
                  emoji: "🏠",
                  desc: "Learn how home loans work, what deposits mean, and avoid common mistakes when buying your first property.",
                },
                {
                  title: "Renters",
                  emoji: "🔑",
                  desc: "Know what rent you can afford, what to check before signing a lease, and how to protect your deposit.",
                },
                {
                  title: "Couples Planning a Future",
                  emoji: "💑",
                  desc: "Compare renting vs buying, calculate affordability together, and make informed decisions for your shared future.",
                },
                {
                  title: "Beginner Investors",
                  emoji: "📈",
                  desc: "Discover how property can make you money, learn to spot good deals, and understand rental income basics.",
                },
                {
                  title: "Sellers",
                  emoji: "🏷️",
                  desc: "Learn how to prepare your property, avoid pricing mistakes, and make your listing more attractive to buyers.",
                },
                {
                  title: "People Relocating",
                  emoji: "🗺️",
                  desc: "Choose the right area for your lifestyle, compare locations properly, and avoid moving somewhere that doesn't fit.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-gray-200 rounded-xl p-5"
                >
                  <div className="text-2xl mb-2">{item.emoji}</div>
                  <h3 className="text-base font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Learning Topics */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-10">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-2">
                  Featured Learning Topics
                </h2>
                <p className="text-gray-500">
                  Start with these essential modules
                </p>
              </div>
              <a
                href="/education"
                className="text-blue-600 font-medium hover:text-blue-700 text-sm"
              >
                View All Topics →
              </a>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredTopics.map((topic, idx) => (
                <a
                  key={idx}
                  href={topic.link}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all block group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span
                      className={`${topic.type === "premium" ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-green-50 text-green-700 border-green-200"} border rounded-full px-3 py-0.5 text-xs font-medium`}
                    >
                      {topic.type === "premium" ? "★ Premium" : "✓ Free"}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1.5 group-hover:text-blue-600 transition-colors">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Learn the essentials in simple language
                  </p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Properties */}
        {featuredListings.length > 0 && (
          <section className="border-b border-gray-200 bg-gray-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
              <div className="flex flex-wrap justify-between items-end gap-4 mb-10">
                <div>
                  <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-2">
                    Featured Properties
                  </h2>
                  <p className="text-gray-500">
                    Browse available listings from trusted agents
                  </p>
                </div>
                <a
                  href="/properties"
                  className="text-blue-600 font-medium hover:text-blue-700 text-sm"
                >
                  View All Properties →
                </a>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredListings.map((listing) => (
                  <a
                    key={listing.id}
                    href={`/properties/${listing.id}`}
                    className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all block"
                  >
                    <div className="h-44 bg-gray-100">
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
                    </div>
                    <div className="p-5">
                      <span className="bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-xs text-gray-700 font-medium">
                        {listing.listing_type}
                      </span>
                      <h3 className="text-sm font-semibold text-gray-900 mt-3 mb-1 leading-snug line-clamp-2">
                        {listing.title}
                      </h3>
                      <p className="text-xs text-gray-500 mb-2">
                        {listing.location}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                        {listing.bedrooms && (
                          <span>{listing.bedrooms} bed</span>
                        )}
                        {listing.bathrooms && (
                          <span>{listing.bathrooms} bath</span>
                        )}
                      </div>
                      <p className="text-lg font-bold text-gray-900">
                        R {Number(listing.price).toLocaleString()}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Trust Section */}
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="text-center mb-10">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-3">
                Why People Trust Smart Property Insights
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                "Simple and beginner-friendly",
                "Real-life advice, not just theory",
                "Practical tools and calculators",
                "Listings plus education in one place",
                "Built to help people make smarter decisions",
                "Trusted by first-time buyers and investors",
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <p className="text-sm text-gray-600">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-4">
              Not sure where to start? Let us guide you step by step.
            </h2>
            <p className="text-gray-500 mb-8 max-w-xl mx-auto">
              Choose the path that matches your property goals
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={handleStartJourney}
                className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                Start Your Journey
              </button>
              <a
                href="/calculator"
                className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-xl font-semibold hover:border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Check What You Can Afford
              </a>
              <a
                href="/find-agents"
                className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-xl font-semibold hover:border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Find an Agent
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
