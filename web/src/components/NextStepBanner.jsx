"use client";

import { useState, useEffect } from "react";

const GOAL_NEXT_STEPS = {
  buying: [
    {
      condition: (j) => !j.calculator_used,
      label: "Calculate your bond affordability →",
      link: "/calculator",
      color: "blue",
      note: "Know exactly what you can afford",
    },
    {
      condition: (j) => j.calculator_used && j.knowledge_score < 30,
      label: "Learn about home loans →",
      link: "/education/first-time-buyers/what-is-home-loan",
      color: "green",
      note: "Understand the basics before committing",
    },
    {
      condition: (j) => j.knowledge_score >= 30 && !j.properties_viewed?.length,
      label: "Start browsing properties →",
      link: "/properties?listingType=For+Sale",
      color: "blue",
      note: "You have the knowledge — explore listings",
    },
    {
      condition: (j) => j.readiness_score >= 60 && !j.agent_contacted,
      label: "You're ready — connect with an agent →",
      link: "/find-agents",
      color: "purple",
      note: "Your readiness score qualifies you",
    },
    {
      condition: () => true,
      label: "Browse properties for sale →",
      link: "/properties?listingType=For+Sale",
      color: "blue",
      note: null,
    },
  ],
  renting: [
    {
      condition: (j) => !j.calculator_used,
      label: "Check your rent affordability →",
      link: "/calculator",
      color: "blue",
      note: "Know your safe rent range",
    },
    {
      condition: (j) => j.calculator_used && j.knowledge_score < 20,
      label: "Learn what to check before signing →",
      link: "/education/renting/how-much-rent-afford",
      color: "green",
      note: "Protect yourself before committing",
    },
    {
      condition: (j) => j.readiness_score >= 50 && !j.agent_contacted,
      label: "Find a property to rent →",
      link: "/properties?listingType=For+Rent",
      color: "blue",
      note: "You're ready to start viewing",
    },
    {
      condition: () => true,
      label: "Browse rental properties →",
      link: "/properties?listingType=For+Rent",
      color: "blue",
      note: null,
    },
  ],
  investing: [
    {
      condition: (j) => !j.calculator_used,
      label: "Calculate your investment returns →",
      link: "/calculator",
      color: "blue",
      note: "See your ROI and cash flow",
    },
    {
      condition: (j) => j.calculator_used && j.knowledge_score < 20,
      label: "Learn how property earns money →",
      link: "/education/investors/how-property-makes-money",
      color: "green",
      note: "Essential knowledge for investors",
    },
    {
      condition: (j) => j.readiness_score >= 50,
      label: "Browse investment properties →",
      link: "/properties?listingType=For+Sale",
      color: "blue",
      note: "Find your next investment",
    },
    {
      condition: () => true,
      label: "Browse investment properties →",
      link: "/properties?listingType=For+Sale",
      color: "blue",
      note: null,
    },
  ],
  selling: [
    {
      condition: (j) => !j.calculator_used,
      label: "Calculate your selling price →",
      link: "/calculator",
      color: "blue",
      note: "Get your recommended listing price",
    },
    {
      condition: (j) => j.calculator_used && !j.agent_contacted,
      label: "Find an agent to sell your property →",
      link: "/find-agents",
      color: "purple",
      note: "Connect with an experienced selling agent",
    },
    {
      condition: () => true,
      label: "Learn how to price correctly →",
      link: "/education/sellers/how-to-price-correctly",
      color: "green",
      note: null,
    },
  ],
  relocating: [
    {
      condition: (j) => !j.calculator_used,
      label: "Calculate relocation costs →",
      link: "/calculator",
      color: "blue",
      note: "Know what you can afford in your new city",
    },
    {
      condition: (j) => j.calculator_used,
      label: "Browse properties in your destination →",
      link: "/properties",
      color: "blue",
      note: "Start exploring your new area",
    },
    {
      condition: () => true,
      label: "Browse properties in your destination →",
      link: "/properties",
      color: "blue",
      note: null,
    },
  ],
  learning: [
    {
      condition: () => true,
      label: "Start learning from the Education Hub →",
      link: "/education",
      color: "green",
      note: "Explore all property topics",
    },
  ],
};

const COLOR_MAP = {
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-800",
    btn: "bg-blue-600 hover:bg-blue-700",
    dot: "bg-blue-500",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-800",
    btn: "bg-green-600 hover:bg-green-700",
    dot: "bg-green-500",
  },
  purple: {
    bg: "bg-purple-50",
    border: "border-purple-200",
    text: "text-purple-800",
    btn: "bg-purple-600 hover:bg-purple-700",
    dot: "bg-purple-500",
  },
};
const GOAL_EMOJI = {
  buying: "🏠",
  renting: "🔑",
  investing: "📈",
  selling: "🏷️",
  relocating: "🗺️",
  learning: "💡",
};
const STAGE_LABEL = {
  exploring: "Exploring",
  planning: "Planning",
  preparing: "Preparing",
  "ready-to-act": "Ready to Act",
  active: "Active",
};

export default function NextStepBanner({ compact = false }) {
  const [journey, setJourney] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const loadJourney = () => {
    const cached = localStorage.getItem("journeyCache");
    if (cached) {
      try {
        setJourney(JSON.parse(cached));
      } catch {}
    }
  };

  useEffect(() => {
    // Read from cache first (instant)
    loadJourney();

    // Background refresh from API
    const storedUser = localStorage.getItem("user");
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

    // Listen for journey cache updates (from calculator, education, etc.)
    const handleStorageChange = (e) => {
      if (e.key === "journeyCache") loadJourney();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  if (!journey || dismissed) return null;

  const steps = GOAL_NEXT_STEPS[journey.goal] || [];
  const nextStep = steps.find((s) => s.condition(journey));
  if (!nextStep) return null;

  const colors = COLOR_MAP[nextStep.color] || COLOR_MAP.blue;
  const goalEmoji = GOAL_EMOJI[journey.goal] || "📋";
  const stageLabel = STAGE_LABEL[journey.stage] || "Exploring";
  const progress = journey.readiness_score || 0;

  if (compact) {
    return (
      <div
        className={`${colors.bg} border ${colors.border} rounded-xl px-4 py-3 flex items-center justify-between gap-4`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-lg flex-shrink-0">{goalEmoji}</span>
          <div className="min-w-0">
            <p className={`text-xs font-medium ${colors.text} truncate`}>
              Your next step · {stageLabel} · {progress}% ready
            </p>
            <a
              href={nextStep.link}
              className={`text-sm font-semibold ${colors.text} hover:underline`}
            >
              {nextStep.label}
            </a>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-gray-400 hover:text-gray-600 flex-shrink-0"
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-2xl p-5`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">{goalEmoji}</span>
            <div>
              <p
                className={`text-xs font-semibold ${colors.text} uppercase tracking-wide`}
              >
                Your Journey
              </p>
              <p className="text-xs text-gray-500">
                {journey.goal.charAt(0).toUpperCase() + journey.goal.slice(1)} ·{" "}
                {stageLabel}
              </p>
            </div>
          </div>
          <div className="w-full bg-white bg-opacity-60 rounded-full h-1.5 mb-3">
            <div
              className={`h-1.5 rounded-full ${colors.dot} transition-all`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className={`text-sm font-semibold ${colors.text} mb-1`}>
            Next step for you:
          </p>
          {nextStep.note && (
            <p className="text-xs text-gray-500 mb-3">{nextStep.note}</p>
          )}
          <a
            href={nextStep.link}
            className={`inline-flex items-center gap-2 ${colors.btn} text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors`}
          >
            {nextStep.label}
          </a>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-1"
        >
          <svg
            className="w-5 h-5"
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
    </div>
  );
}
