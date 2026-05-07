"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";

// ─── Question Flows per Goal ───────────────────────────────────────────────
const QUESTION_FLOWS = {
  buying: [
    {
      key: "budget",
      question: "What is your budget for buying?",
      hint: "Enter the maximum amount you are comfortable spending",
      type: "number",
      placeholder: "e.g. 800000",
      prefix: "R",
    },
    {
      key: "monthlyIncome",
      question: "What is your gross monthly income?",
      hint: "This helps us check if the property is affordable for you",
      type: "number",
      placeholder: "e.g. 25000",
      prefix: "R",
    },
    {
      key: "deposit",
      question: "Do you have a deposit saved?",
      hint: "Most banks require at least 10% of the property price",
      type: "select",
      options: [
        "Yes, I have 10% or more saved",
        "Partially — less than 10% saved",
        "No, not yet",
      ],
    },
    {
      key: "foundProperty",
      question: "Have you found a property you like?",
      hint: "This tells us how far along your search is",
      type: "select",
      options: [
        "Yes, I have found one",
        "Still searching",
        "I haven't started yet",
      ],
    },
    {
      key: "financing",
      question: "Do you need a home loan?",
      hint: "Most buyers use a bank loan (bond) to finance their purchase",
      type: "select",
      options: [
        "Yes, I need a home loan",
        "No, I'm paying cash",
        "Not sure yet",
      ],
    },
    {
      key: "preferredArea",
      question: "Which area are you looking in?",
      hint: "Helps us match you with relevant properties",
      type: "text",
      placeholder: "e.g. Johannesburg, Cape Town, Durban",
    },
    {
      key: "timeline",
      question: "What is your buying timeline?",
      hint: "Knowing your timeline helps us prioritise what to do first",
      type: "select",
      options: [
        "Within 1 month",
        "1–3 months",
        "3–6 months",
        "6+ months",
        "Not sure yet",
      ],
    },
  ],
  renting: [
    {
      key: "monthlyIncome",
      question: "What is your monthly income?",
      hint: "We'll use this to calculate how much rent you can safely afford",
      type: "number",
      placeholder: "e.g. 18000",
      prefix: "R",
    },
    {
      key: "monthlyExpenses",
      question: "What are your monthly expenses (excluding rent)?",
      hint: "Include food, transport, phone, insurance, and other bills",
      type: "number",
      placeholder: "e.g. 8000",
      prefix: "R",
    },
    {
      key: "preferredArea",
      question: "Which area are you looking to rent in?",
      hint: "Area affects price, transport, and your lifestyle quality",
      type: "text",
      placeholder: "e.g. Cape Town CBD, Rosebank, Umhlanga",
    },
    {
      key: "propertyType",
      question: "What type of place are you looking for?",
      hint: "Helps us match you with the right listings",
      type: "select",
      options: [
        "Bachelor / Studio",
        "1-Bedroom apartment",
        "2-Bedroom apartment",
        "3+ Bedroom house",
        "Any — open to options",
      ],
    },
    {
      key: "timeline",
      question: "When do you need to move?",
      hint: "Your timeline determines how urgently you need to act",
      type: "select",
      options: ["Within 2 weeks", "Within 1 month", "1–3 months", "No rush"],
    },
    {
      key: "petFriendly",
      question: "Do you need a pet-friendly place?",
      hint: "Important to know upfront — not all landlords allow pets",
      type: "select",
      options: ["Yes, I have pets", "No pets"],
    },
  ],
  selling: [
    {
      key: "estimatedValue",
      question: "What is your property's estimated value?",
      hint: "Your best estimate — an agent can confirm the exact value",
      type: "number",
      placeholder: "e.g. 1200000",
      prefix: "R",
    },
    {
      key: "propertyCondition",
      question: "What condition is your property in?",
      hint: "Condition affects your selling price and buyer interest",
      type: "select",
      options: [
        "Excellent — move-in ready",
        "Good — minor cosmetic work needed",
        "Needs minor repairs",
        "Needs major repairs",
      ],
    },
    {
      key: "urgency",
      question: "What is your main priority?",
      hint: "This determines the strategy — quick sale vs. maximising price",
      type: "select",
      options: [
        "Quick sale — I need to sell fast",
        "Best price — I can wait",
        "Flexible — either works",
      ],
    },
    {
      key: "area",
      question: "Where is your property located?",
      hint: "Location affects pricing and buyer demand",
      type: "text",
      placeholder: "e.g. Sandton, Stellenbosch",
    },
    {
      key: "agentStatus",
      question: "Do you already have an agent?",
      hint: "A good agent can sell faster and at a better price",
      type: "select",
      options: [
        "Yes, I have an agent",
        "No, looking for one",
        "No, I plan to sell privately",
      ],
    },
  ],
  investing: [
    {
      key: "budget",
      question: "What is your investment budget?",
      hint: "How much are you able to invest in a property?",
      type: "number",
      placeholder: "e.g. 500000",
      prefix: "R",
    },
    {
      key: "monthlyIncome",
      question: "What is your monthly income?",
      hint: "Helps us assess your borrowing capacity",
      type: "number",
      placeholder: "e.g. 35000",
      prefix: "R",
    },
    {
      key: "riskLevel",
      question: "What is your risk tolerance?",
      hint: "Higher risk can mean higher returns, but also bigger losses",
      type: "select",
      options: [
        "Low risk — stable, predictable returns",
        "Medium risk — balanced approach",
        "High risk — maximum returns",
      ],
    },
    {
      key: "strategy",
      question: "What is your investment strategy?",
      hint: "Rental gives monthly income. Resale gives a lump sum profit later",
      type: "select",
      options: [
        "Rental income — monthly cash flow",
        "Resale profit — buy and sell",
        "Both — open to either",
      ],
    },
    {
      key: "experience",
      question: "What is your investment experience?",
      hint: "Helps us give you the right level of guidance",
      type: "select",
      options: [
        "First time investor",
        "Some experience (1–2 properties)",
        "Experienced investor (3+ properties)",
      ],
    },
    {
      key: "preferredArea",
      question: "Which area are you targeting?",
      hint: "Area determines rental demand and capital growth",
      type: "text",
      placeholder: "e.g. Cape Town CBD, Pretoria East",
    },
  ],
  relocating: [
    {
      key: "destination",
      question: "Where are you relocating to?",
      hint: "This helps us suggest area guides and matching properties",
      type: "text",
      placeholder: "e.g. Cape Town, Durban, Johannesburg",
    },
    {
      key: "timeline",
      question: "When are you moving?",
      hint: "Your timeline affects how urgently you need to act",
      type: "select",
      options: [
        "Within 1 month",
        "1–3 months",
        "3–6 months",
        "6+ months",
        "Not sure yet",
      ],
    },
    {
      key: "rentOrBuy",
      question: "Will you rent or buy at your new location?",
      hint: "Renting gives flexibility. Buying builds wealth. Both are valid",
      type: "select",
      options: [
        "Rent — I want flexibility",
        "Buy — I want to own",
        "Not sure yet",
      ],
    },
    {
      key: "householdSize",
      question: "How many people are in your household?",
      hint: "Helps us suggest the right size property",
      type: "select",
      options: [
        "Just me",
        "2 people",
        "Small family (3–4)",
        "Larger family (5+)",
      ],
    },
    {
      key: "budget",
      question: "What is your monthly housing budget?",
      hint: "Include rent or bond payment — whichever applies",
      type: "number",
      placeholder: "e.g. 8000",
      prefix: "R",
    },
  ],
  learning: [
    {
      key: "experienceLevel",
      question: "How familiar are you with property?",
      hint: "Be honest — this helps us recommend the right starting point",
      type: "select",
      options: [
        "Complete beginner — I know very little",
        "Some knowledge — I understand the basics",
        "Fairly experienced — I want to go deeper",
      ],
    },
    {
      key: "interest",
      question: "What topic interests you most?",
      hint: "We'll build a learning path specifically around this",
      type: "select",
      options: [
        "Buying my first property",
        "Property investing",
        "Selling property",
        "Renting smart",
        "General property knowledge",
      ],
    },
    {
      key: "actionTimeline",
      question: "When do you plan to take action?",
      hint: "Even if you're just learning, it helps to know your rough timeline",
      type: "select",
      options: [
        "Within 6 months",
        "6–12 months",
        "1–2 years",
        "Just learning for now",
      ],
    },
  ],
};

const GOAL_OPTIONS = [
  {
    value: "buying",
    label: "Buy property",
    emoji: "🏠",
    desc: "Purchase your first or next home",
  },
  {
    value: "renting",
    label: "Rent a place",
    emoji: "🔑",
    desc: "Find and secure the right rental",
  },
  {
    value: "selling",
    label: "Sell property",
    emoji: "🏷️",
    desc: "Sell your existing property for the best price",
  },
  {
    value: "investing",
    label: "Invest in property",
    emoji: "📈",
    desc: "Build wealth through property investment",
  },
  {
    value: "relocating",
    label: "Relocate",
    emoji: "🗺️",
    desc: "Move to a new area or city",
  },
  {
    value: "learning",
    label: "Just learning",
    emoji: "💡",
    desc: "Understand how property works before acting",
  },
];

// Step plans per goal — shown in the done confirmation screen
const GOAL_STEPS = {
  buying: [
    "Learn the basics (home loans, costs)",
    "Check affordability with the calculator",
    "Explore available properties",
    "Compare options & locations",
    "Contact a verified agent",
  ],
  renting: [
    "Calculate what rent you can afford",
    "Explore rental properties",
    "Check the lease carefully",
    "Secure deposit & sign",
  ],
  investing: [
    "Learn how property investing works",
    "Calculate expected returns",
    "Explore investment properties",
    "Analyse deals (yield & cash flow)",
    "Make your move",
  ],
  selling: [
    "Prepare your property for listing",
    "Price it correctly with the calculator",
    "List with a verified agent",
    "Negotiate & close the deal",
  ],
  relocating: [
    "Calculate relocation costs",
    "Research your destination",
    "Explore available properties",
    "Plan your move",
  ],
  learning: [
    "Start with the basics",
    "Explore your area of interest",
    "Apply your knowledge when ready",
  ],
};

// Profile-only score — low weight (max 30).
// The real readiness is built up by user actions (calculator, modules, properties, agent).
function calculateProfileScore(goal, answers) {
  let score = 0;
  const a = answers || {};
  if (goal === "buying") {
    const budget = parseInt(a.budget) || 0;
    const income = parseInt(a.monthlyIncome) || 0;
    if (budget > 0) score += 8;
    if (income > 0) score += 8;
    if (income > 0 && budget > 0 && budget * 0.007 <= income * 0.3) score += 9;
    if (a.deposit === "Yes, I have 10% or more saved") score += 5;
  } else if (goal === "renting") {
    if (parseInt(a.monthlyIncome) > 0) score += 15;
    if (parseInt(a.monthlyExpenses) > 0) score += 10;
    if (a.preferredArea) score += 5;
  } else if (goal === "selling") {
    if (parseInt(a.estimatedValue) > 0) score += 10;
    if (a.propertyCondition) score += 8;
    if (a.urgency) score += 7;
    if (a.area) score += 5;
  } else if (goal === "investing") {
    if (parseInt(a.budget) > 0) score += 15;
    if (a.strategy) score += 8;
    if (a.experience) score += 7;
  } else if (goal === "relocating") {
    if (a.destination) score += 15;
    if (a.rentOrBuy && a.rentOrBuy !== "Not sure yet") score += 10;
    if (parseInt(a.budget) > 0) score += 5;
  } else if (goal === "learning") {
    if (a.interest) score += 20;
    if (a.actionTimeline && a.actionTimeline !== "Just learning for now")
      score += 10;
  }
  return Math.min(score, 30);
}

export default function JourneyTrackerPage() {
  const [phase, setPhase] = useState("loading");
  const [user, setUser] = useState(null);
  const [existingJourney, setExistingJourney] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      window.location.href = "/signin?redirect=/journey-tracker";
      return;
    }
    let parsedUser;
    try {
      parsedUser = JSON.parse(stored);
    } catch {
      window.location.href = "/signin?redirect=/journey-tracker";
      return;
    }
    setUser(parsedUser);
    fetch(`/api/journey?email=${encodeURIComponent(parsedUser.email)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.journey) {
          setExistingJourney(d.journey);
          setPhase("welcome-back");
        } else setPhase("goal-select");
      })
      .catch(() => setPhase("goal-select"));
  }, []);

  const questions = selectedGoal ? QUESTION_FLOWS[selectedGoal] || [] : [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[questionIndex];

  const handleGoalSelect = (goalValue) => {
    setSelectedGoal(goalValue);
    setAnswers({});
    setQuestionIndex(0);
    setCurrentAnswer("");
    setPhase("questions");
  };

  const handleNext = () => {
    const value = currentAnswer.trim();
    if (!value) return;
    const newAnswers = { ...answers, [currentQuestion.key]: value };
    setAnswers(newAnswers);
    setCurrentAnswer("");
    if (questionIndex + 1 < totalQuestions) {
      setQuestionIndex(questionIndex + 1);
    } else {
      saveJourney(newAnswers);
    }
  };

  const handleBack = () => {
    if (questionIndex === 0) {
      setPhase("goal-select");
      setSelectedGoal("");
    } else {
      const prevKey = questions[questionIndex - 1].key;
      setCurrentAnswer(answers[prevKey] || "");
      setQuestionIndex(questionIndex - 1);
    }
  };

  const saveJourney = async (finalAnswers) => {
    if (!user?.email) return;
    setSaving(true);
    setError(null);
    try {
      const profileScore = calculateProfileScore(selectedGoal, finalAnswers);
      const res = await fetch("/api/journey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          goal: selectedGoal,
          answers: finalAnswers,
          readiness_score: profileScore, // starts low — actions will grow this
          stage: "exploring",
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      const data = await res.json();
      if (data.journey) {
        setExistingJourney(data.journey);
        localStorage.setItem("journeyCache", JSON.stringify(data.journey));
      }
      localStorage.setItem("journeyEmail", user.email);
      setPhase("done");
    } catch (e) {
      console.error(e);
      setError("Could not save your journey. Please try again.");
      setSaving(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (phase === "loading") {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div
              className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full mx-auto mb-4"
              style={{ animation: "spin 0.9s linear infinite" }}
            ></div>
            <p className="text-gray-500">Loading your journey…</p>
          </div>
          <style
            jsx
            global
          >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    );
  }

  // ── RETURNING USER — exactly two CTAs ───────────────────────────────────
  if (phase === "welcome-back" && existingJourney) {
    const goalInfo = GOAL_OPTIONS.find((g) => g.value === existingJourney.goal);
    const modulesRead = existingJourney.modules_viewed?.length || 0;
    const propertiesViewed = existingJourney.properties_viewed?.length || 0;
    const calcUsed = !!existingJourney.calculator_used;
    const agentContacted = !!existingJourney.agent_contacted;

    const actions = [
      { label: "Calculator used", done: calcUsed, link: "/calculator" },
      {
        label: `${modulesRead} module${modulesRead !== 1 ? "s" : ""} read`,
        done: modulesRead > 0,
        link: "/education",
      },
      {
        label: `${propertiesViewed} propert${propertiesViewed !== 1 ? "ies" : "y"} viewed`,
        done: propertiesViewed > 0,
        link: "/properties",
      },
      { label: "Agent contacted", done: agentContacted, link: "/find-agents" },
    ];

    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-4 py-20">
          <div className="max-w-xl w-full text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">👋</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back
              {user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}!
            </h1>
            <p className="text-gray-500 mb-6">
              Your active goal:{" "}
              <span className="font-semibold text-gray-900">
                {goalInfo?.emoji} {goalInfo?.label}
              </span>
            </p>

            {/* Action-based progress — no misleading percentage */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6 text-left">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Your Progress
              </p>
              <div className="grid grid-cols-2 gap-2">
                {actions.map((item, i) => (
                  <a
                    key={i}
                    href={item.done ? "#" : item.link}
                    className={`flex items-center gap-2 p-2.5 rounded-xl transition-colors ${item.done ? "bg-green-50 cursor-default" : "bg-gray-50 hover:bg-blue-50"}`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center ${item.done ? "bg-green-500" : "bg-gray-200"}`}
                    >
                      {item.done ? (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium ${item.done ? "text-green-800" : "text-gray-500"}`}
                    >
                      {item.label}
                    </span>
                  </a>
                ))}
              </div>
              {!calcUsed && !agentContacted && modulesRead === 0 && (
                <p className="text-xs text-blue-600 mt-3 font-medium text-center">
                  Complete actions to make real progress on your journey
                </p>
              )}
            </div>

            {/* EXACTLY TWO CTAs for returning user */}
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/my-journey"
                className="flex-1 bg-blue-600 text-white py-3.5 px-6 rounded-xl font-bold hover:bg-blue-700 transition-colors"
              >
                View My Dashboard →
              </a>
              <button
                onClick={() => {
                  setPhase("goal-select");
                  setExistingJourney(null);
                }}
                className="flex-1 bg-white border border-gray-200 text-gray-700 py-3.5 px-6 rounded-xl font-bold hover:bg-gray-50 transition-colors"
              >
                Update My Goal
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── Goal Select ──────────────────────────────────────────────────────────
  if (phase === "goal-select") {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-20 px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                Smart Property Guide
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
                What are you trying to do?
              </h1>
              <p className="text-lg text-gray-500">
                Choose your goal and we will guide you step-by-step through your
                property journey.
              </p>
            </div>
            <div className="space-y-3">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal.value}
                  onClick={() => handleGoalSelect(goal.value)}
                  className="w-full flex items-center gap-5 bg-white border-2 border-gray-200 rounded-2xl p-5 text-left hover:border-blue-400 hover:bg-blue-50 transition-all group"
                >
                  <div className="w-14 h-14 bg-gray-50 group-hover:bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
                    <span className="text-3xl">{goal.emoji}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-gray-900 group-hover:text-blue-900 mb-0.5">
                      {goal.label}
                    </p>
                    <p className="text-sm text-gray-500">{goal.desc}</p>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-300 group-hover:text-blue-500 flex-shrink-0 transition-colors"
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
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── Questions ─────────────────────────────────────────────────────────────
  if (phase === "questions" && currentQuestion) {
    const goalInfo = GOAL_OPTIONS.find((g) => g.value === selectedGoal);
    const isAnswered = currentAnswer.trim().length > 0;
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-20 px-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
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
                Back
              </button>
              <span className="text-sm font-medium text-gray-400">
                {questionIndex + 1} of {totalQuestions}
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mb-10 overflow-hidden">
              <div
                className="h-1.5 rounded-full bg-blue-600 transition-all duration-500"
                style={{
                  width: `${((questionIndex + 1) / totalQuestions) * 100}%`,
                }}
              ></div>
            </div>
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 rounded-full px-3 py-1 text-sm font-medium mb-8">
              <span>{goalInfo?.emoji}</span>
              <span>{goalInfo?.label}</span>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {currentQuestion.question}
              </h2>
              {currentQuestion.hint && (
                <p className="text-sm text-gray-500 mb-8">
                  {currentQuestion.hint}
                </p>
              )}
              {(currentQuestion.type === "text" ||
                currentQuestion.type === "number") && (
                <div className="relative">
                  {currentQuestion.prefix && (
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-lg">
                      {currentQuestion.prefix}
                    </span>
                  )}
                  <input
                    type={currentQuestion.type}
                    placeholder={currentQuestion.placeholder}
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && isAnswered) handleNext();
                    }}
                    className={`w-full border-2 border-gray-200 rounded-xl py-4 pr-4 text-lg text-gray-900 focus:outline-none focus:border-blue-500 transition-colors ${currentQuestion.prefix ? "pl-10" : "pl-4"}`}
                    autoFocus
                  />
                </div>
              )}
              {currentQuestion.type === "select" && (
                <div className="space-y-3">
                  {currentQuestion.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setCurrentAnswer(opt)}
                      className={`w-full text-left px-5 py-4 rounded-xl border-2 font-medium transition-all ${currentAnswer === opt ? "border-blue-500 bg-blue-50 text-blue-900" : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {error && (
              <p className="text-red-600 text-sm mb-4 text-center">{error}</p>
            )}
            <button
              onClick={handleNext}
              disabled={!isAnswered || saving}
              className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${isAnswered && !saving ? "bg-blue-600 text-white hover:bg-blue-700 shadow-sm" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
            >
              {saving
                ? "Saving…"
                : questionIndex + 1 === totalQuestions
                  ? "Complete My Journey →"
                  : "Continue →"}
            </button>
          </div>
        </div>
      </>
    );
  }

  // ── Done — SINGLE CTA ONLY ────────────────────────────────────────────────
  if (phase === "done") {
    const goalInfo = GOAL_OPTIONS.find((g) => g.value === selectedGoal);
    const steps = GOAL_STEPS[selectedGoal] || [
      "Get started",
      "Take action",
      "Reach your goal",
    ];

    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-20 px-4">
          <div className="max-w-xl mx-auto text-center">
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Your journey is set up!
            </h1>
            <p className="text-gray-500 mb-8">
              We've built your personalised step-by-step plan for{" "}
              <strong className="text-gray-900">
                {goalInfo?.emoji} {goalInfo?.label}
              </strong>
              .
            </p>

            {/* Step plan preview */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 text-left">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
                Your Step-by-Step Plan
              </p>
              <div className="space-y-3">
                {steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${i === 0 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"}`}
                    >
                      {i + 1}
                    </div>
                    <span
                      className={`text-sm font-medium ${i === 0 ? "text-gray-900" : "text-gray-400"}`}
                    >
                      {step}
                      {i === 0 && (
                        <span className="ml-2 text-blue-600 text-xs font-semibold">
                          ← Start here
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                <p className="text-xs text-blue-700 font-medium">
                  📊 Your progress is tracked by real actions — not just your
                  profile answers. The more you do, the further you advance.
                </p>
              </div>
            </div>

            {/* ─── SINGLE CTA only after journey completion ─── */}
            <a
              href="/my-journey"
              className="block w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              View My Full Dashboard →
            </a>
            <p className="text-xs text-gray-400 mt-4">
              Your dashboard updates in real-time as you take action.
            </p>
          </div>
        </div>
      </>
    );
  }

  return null;
}
