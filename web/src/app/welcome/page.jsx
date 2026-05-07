"use client";

import { useEffect, useState } from "react";

// Smart welcome page — shown after signup (new user) OR after signin when redirected here
// Determines state from URL param: ?new=1 = brand new user, otherwise returning

export default function WelcomePage() {
  const [user, setUser] = useState(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      window.location.href = "/signup";
      return;
    }
    try {
      setUser(JSON.parse(stored));
    } catch {
      window.location.href = "/signup";
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    setIsNew(urlParams.get("new") === "1");
  }, []);

  if (!user) return null;

  const firstName = user.full_name?.split(" ")[0] || "there";

  // ── New User ─────────────────────────────────────────────────────────────────
  if (isNew) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center py-16 px-4 font-inter">
        <div className="max-w-md w-full text-center">
          {/* Logo */}
          <a href="/" className="inline-flex items-center justify-center mb-8">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
              <svg
                className="w-7 h-7 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </div>
          </a>

          {/* Greeting */}
          <div className="mb-8">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-gray-100">
              <span className="text-4xl">👋</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Welcome, {firstName}!
            </h1>
            <p className="text-gray-500 text-lg leading-relaxed">
              Your account is ready. Let's build your personalised property
              journey — it only takes 2 minutes.
            </p>
          </div>

          {/* What happens next info */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-8 text-left space-y-4">
            {[
              {
                emoji: "🎯",
                title: "Pick your goal",
                desc: "Tell us what you're trying to do — buy, rent, invest or sell.",
              },
              {
                emoji: "📋",
                title: "Answer a few questions",
                desc: "We'll use your answers to build a personalised guidance plan.",
              },
              {
                emoji: "🚀",
                title: "Get your dashboard",
                desc: "See exactly what to do next, with step-by-step guidance.",
              },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="text-2xl flex-shrink-0 mt-0.5">
                  {item.emoji}
                </span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {item.title}
                  </p>
                  <p className="text-gray-500 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* SINGLE CTA — new user */}
          <a
            href="/journey-tracker"
            className="block w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            Choose Your Goal →
          </a>
          <p className="text-xs text-gray-400 mt-4">
            Takes about 2 minutes. You can update it any time.
          </p>
        </div>
      </div>
    );
  }

  // ── Returning User (shouldn't reach here normally, but as fallback) ──────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center py-16 px-4 font-inter">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">👋</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Welcome back, {firstName}!
        </h1>
        <p className="text-gray-500 mb-8">
          Pick up where you left off on your property journey.
        </p>
        <div className="flex flex-col gap-3">
          <a
            href="/my-journey"
            className="block w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-colors"
          >
            View My Dashboard →
          </a>
          <a
            href="/journey-tracker"
            className="block w-full bg-white border border-gray-200 text-gray-700 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-colors"
          >
            Update My Goal
          </a>
        </div>
      </div>
    </div>
  );
}
