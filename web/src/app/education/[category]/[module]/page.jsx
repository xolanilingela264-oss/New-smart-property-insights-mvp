"use client";

import { educationCategories, educationModules } from "@/data/educationModules";
import { useEffect, useState, useRef } from "react";
import Navbar from "@/components/Navbar";

export default function ModulePage({ params }) {
  const [user, setUser] = useState(null);
  const [journey, setJourney] = useState(null);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const trackedRef = useRef(false);

  const category = educationCategories.find((c) => c.id === params.category);
  const modules = educationModules[params.category] || [];
  const module = modules.find((m) => m.id === params.module);

  useEffect(() => {
    const userData =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    const cachedJourney =
      typeof window !== "undefined"
        ? localStorage.getItem("journeyCache")
        : null;
    if (cachedJourney) {
      try {
        setJourney(JSON.parse(cachedJourney));
      } catch {}
    }
    if (userData) {
      try {
        const u = JSON.parse(userData);
        setUser(u);
        if (
          !trackedRef.current &&
          module &&
          !(module.isPremium && !u?.premium_access)
        ) {
          trackedRef.current = true;
          fetch("/api/journey/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: u.email,
              action: "module_viewed",
              metadata: { moduleId: params.module, category: params.category },
            }),
          })
            .then((r) => r.json())
            .then((d) => {
              if (d.journey) {
                localStorage.setItem("journeyCache", JSON.stringify(d.journey));
                setJourney(d.journey);
              }
            })
            .catch(() => {});
        }
      } catch {}
    }
  }, []);

  if (!category || !module) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Module Not Found
            </h1>
            <p className="text-sm text-gray-500 mb-4">
              This module may have moved or doesn't exist yet.
            </p>
            <a href="/education" className="text-blue-600 hover:text-blue-700">
              ← Back to Education Hub
            </a>
          </div>
        </div>
      </>
    );
  }

  const isLocked = module.isPremium && !user?.premium_access;

  if (isLocked && !showAuthPrompt) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white font-inter">
          <section className="border-b border-gray-200 bg-white">
            <div className="max-w-4xl mx-auto px-6 py-12">
              <a
                href={`/education/${params.category}`}
                className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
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
                Back to {category.title}
              </a>
              <div className="text-center max-w-2xl mx-auto">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg
                    className="w-8 h-8 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <span className="bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-xs font-medium inline-block mb-4">
                  ★ Premium Content
                </span>
                <h1 className="text-3xl font-semibold text-gray-900 tracking-tight mb-4">
                  {module.title}
                </h1>
                <p className="text-gray-600 mb-8">
                  {module.preview ||
                    "This premium module contains advanced strategies and detailed insights to help you make better property decisions."}
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-8">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    What you will learn:
                  </h3>
                  <ul className="text-sm text-gray-600 space-y-2 text-left max-w-md mx-auto">
                    <li className="flex items-start gap-2">
                      <span className="text-gray-400 mr-2">-</span>
                      Detailed real-life examples
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-gray-400 mr-2">-</span>
                      Step-by-step practical advice
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-gray-400 mr-2">-</span>
                      Common mistakes to avoid
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-gray-400 mr-2">-</span>
                      Smart tips from experts
                    </li>
                  </ul>
                </div>
                {user ? (
                  <a
                    href="/premium"
                    className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Unlock Premium Access
                  </a>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <a
                      href="/signin?redirect=/premium"
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                      Sign In to Unlock
                    </a>
                    <a
                      href="/signup?redirect=/premium"
                      className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-lg font-medium hover:border-gray-300 hover:bg-gray-50 transition-colors"
                    >
                      Create Account
                    </a>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </>
    );
  }

  const content = module.content;

  // Compute next modules — goal-based + exclude viewed
  const getNextModules = () => {
    const viewedIds = new Set(journey?.modules_viewed || []);
    viewedIds.add(params.module);
    const userGoal = journey?.goal;

    // Goal → category mapping for cross-category suggestions
    const goalCategory = {
      buying: "first-time-buyers",
      renting: "renting",
      investing: "investors",
      selling: "sellers",
      relocating: "first-time-buyers",
    };

    // First, prioritize modules in the goal's category
    const goalCat = goalCategory[userGoal] || params.category;
    const goalCatModules = (educationModules[goalCat] || []).filter(
      (m) => !viewedIds.has(m.id) && !m.isPremium,
    );

    // Then same-category modules
    const sameCatModules = modules.filter(
      (m) => !viewedIds.has(m.id) && !m.isPremium && m.id !== params.module,
    );

    // Merge: goal-category first, then same category (dedup by id)
    const seen = new Set();
    const merged = [...goalCatModules, ...sameCatModules].filter((m) => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });

    return merged.slice(0, 3).map((m) => ({
      ...m,
      category: goalCatModules.includes(m) ? goalCat : params.category,
    }));
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white font-inter">
        <section className="border-b border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto px-6 py-12">
            <a
              href={`/education/${params.category}`}
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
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
              Back to {category.title}
            </a>
            <div className="mb-6">
              <span
                className={`${
                  module.isPremium
                    ? "bg-blue-50 text-blue-600"
                    : "bg-white border border-gray-200 text-gray-700"
                } rounded-full px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 mb-4`}
              >
                {module.isPremium ? "★ Premium" : "✓ Free"}
              </span>
              <h1 className="text-4xl font-semibold text-gray-900 tracking-tight">
                {module.title}
              </h1>
            </div>
          </div>
        </section>

        <section className="bg-gray-50">
          <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
            {/* Simple Explanation */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Simple Explanation
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                {content.simple}
              </p>
            </div>

            {/* Real-Life Scenario */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Real-Life Scenario
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                {content.realLife}
              </p>
            </div>

            {/* What To Do */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                What To Do ✅
              </h2>
              <ul className="space-y-2">
                {content.whatToDo.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-gray-600"
                  >
                    <span className="text-gray-400 mr-1">-</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* What NOT To Do */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                What NOT To Do ❌
              </h2>
              <ul className="space-y-2">
                {content.whatNotToDo.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-gray-600"
                  >
                    <span className="text-gray-400 mr-1">-</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Simple Solution */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Simple Solution
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                {content.solution}
              </p>
            </div>

            {/* Smart Tip */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-lg">💡</span>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-900 mb-2">
                    Smart Tip
                  </h2>
                  <p className="text-sm text-gray-700">{content.smartTip}</p>
                </div>
              </div>
            </div>

            {/* Video Placeholder */}
            <div className="bg-white border border-gray-200 rounded-xl p-8">
              <div className="text-center">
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
                      strokeWidth={2}
                      d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">
                  Watch Video
                </h3>
                <p className="text-sm text-gray-500">
                  Video content coming soon
                </p>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Next Steps
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <a
                  href={`/education/${params.category}`}
                  className="bg-white border border-gray-200 text-gray-900 px-6 py-3 rounded-lg font-medium hover:border-gray-300 hover:bg-gray-50 transition-colors text-center"
                >
                  ← Back to {category.title}
                </a>
                <a
                  href="/calculator"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors text-center"
                >
                  Check Your Affordability
                </a>
                {user && (
                  <a
                    href="/my-journey"
                    className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors text-center"
                  >
                    My Dashboard →
                  </a>
                )}
              </div>

              {/* Smart next-module recommendations */}
              {(() => {
                const nextMods = getNextModules();
                if (nextMods.length === 0) return null;
                return (
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">
                      📚 Continue Learning — What to Read Next:
                    </p>
                    <div className="space-y-2">
                      {nextMods.map((m) => (
                        <a
                          key={m.id}
                          href={`/education/${m.category || params.category}/${m.id}`}
                          className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 hover:border-blue-300 transition-colors group"
                        >
                          <div>
                            <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-800">
                              {m.title}
                            </p>
                            {m.preview && (
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                                {m.preview}
                              </p>
                            )}
                          </div>
                          <svg
                            className="w-4 h-4 text-blue-500 flex-shrink-0 ml-3"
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
                        </a>
                      ))}
                    </div>
                    {journey && !journey.calculator_used && (
                      <div className="mt-4 bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center justify-between">
                        <p className="text-sm text-green-800 font-medium">
                          🧮 You haven't tried the calculator yet — see what you
                          can afford.
                        </p>
                        <a
                          href="/calculator"
                          className="ml-4 flex-shrink-0 text-xs text-white bg-green-600 px-3 py-1.5 rounded-lg font-semibold hover:bg-green-700"
                        >
                          Try it →
                        </a>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
