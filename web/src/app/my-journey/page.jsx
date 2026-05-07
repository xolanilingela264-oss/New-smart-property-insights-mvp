"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";
import { educationModules, educationCategories } from "@/data/educationModules";

// ── Helpers ────────────────────────────────────────────────────────────────────
function findModuleById(moduleId) {
  for (const [categoryId, mods] of Object.entries(educationModules)) {
    const mod = mods.find((m) => m.id === moduleId);
    if (mod) {
      const cat = educationCategories.find((c) => c.id === categoryId);
      return {
        ...mod,
        categoryId,
        categoryTitle: cat?.title || categoryId,
        link: `/education/${categoryId}/${moduleId}`,
      };
    }
  }
  return null;
}

// Required actions per goal — these gate stage advancement
const GOAL_REQUIRED_ACTIONS = {
  buying: { calculator: true, modules: 1, properties: 1, agent: false },
  renting: { calculator: true, modules: 1, properties: 1, agent: false },
  investing: { calculator: true, modules: 2, properties: 1, agent: false },
  selling: { calculator: false, modules: 1, properties: 0, agent: true },
  relocating: { calculator: true, modules: 0, properties: 1, agent: false },
  learning: { calculator: false, modules: 2, properties: 0, agent: false },
};

// Steps per goal — the authoritative "plan"
const JOURNEY_STEPS = {
  buying: [
    {
      id: "learn",
      label: "Learn the basics",
      desc: "Read a module on home loans, deposits, or costs",
      action: "module",
      link: "/education/first-time-buyers",
    },
    {
      id: "calculate",
      label: "Check your affordability",
      desc: "Use the calculator to know exactly what you can borrow",
      action: "calculator",
      link: "/calculator",
    },
    {
      id: "explore",
      label: "Explore available properties",
      desc: "Browse listings that match your budget and area",
      action: "property",
      link: "/properties?listingType=For+Sale",
    },
    {
      id: "compare",
      label: "Compare your shortlist",
      desc: "Revisit properties you've viewed and decide",
      action: "property2",
      link: "/my-journey",
    },
    {
      id: "agent",
      label: "Contact a verified agent",
      desc: "Get expert help to complete your purchase",
      action: "agent",
      link: "/find-agents",
    },
  ],
  renting: [
    {
      id: "calculate",
      label: "Calculate your rent budget",
      desc: "Know the safe maximum rent you can afford",
      action: "calculator",
      link: "/calculator",
    },
    {
      id: "learn",
      label: "Understand renting basics",
      desc: "Read about deposits, tenant rights, and lease traps",
      action: "module",
      link: "/education/renting",
    },
    {
      id: "explore",
      label: "Explore rental properties",
      desc: "Browse listings in your preferred area",
      action: "property",
      link: "/properties?listingType=For+Rent",
    },
    {
      id: "secure",
      label: "Secure your rental",
      desc: "Contact an agent or landlord and sign your lease",
      action: "agent",
      link: "/find-agents",
    },
  ],
  investing: [
    {
      id: "learn1",
      label: "Learn how investing works",
      desc: "Read about rental yield, cash flow, and capital growth",
      action: "module",
      link: "/education/investors",
    },
    {
      id: "calculate",
      label: "Calculate your returns",
      desc: "Run the numbers before committing to any property",
      action: "calculator",
      link: "/calculator",
    },
    {
      id: "explore",
      label: "Explore investment properties",
      desc: "Find properties with strong rental potential",
      action: "property",
      link: "/properties?listingType=For+Sale",
    },
    {
      id: "learn2",
      label: "Deepen your knowledge",
      desc: "Read at least 2 investment modules",
      action: "module2",
      link: "/education/investors",
    },
    {
      id: "agent",
      label: "Connect with an agent",
      desc: "Get expert guidance on the purchase",
      action: "agent",
      link: "/find-agents",
    },
  ],
  selling: [
    {
      id: "learn",
      label: "Learn how to sell correctly",
      desc: "Understand pricing, presentation, and negotiation",
      action: "module",
      link: "/education/sellers",
    },
    {
      id: "calculate",
      label: "Calculate your selling price",
      desc: "Estimate a realistic market price range",
      action: "calculator",
      link: "/calculator",
    },
    {
      id: "agent",
      label: "Find the right agent",
      desc: "A good agent sells faster and at a better price",
      action: "agent",
      link: "/find-agents",
    },
    {
      id: "close",
      label: "Negotiate and close",
      desc: "Review offers and complete the sale",
      action: "agent2",
      link: "/find-agents",
    },
  ],
  relocating: [
    {
      id: "calculate",
      label: "Calculate relocation costs",
      desc: "Understand housing costs in your new city",
      action: "calculator",
      link: "/calculator",
    },
    {
      id: "explore",
      label: "Explore your destination",
      desc: "Browse available properties in your target area",
      action: "property",
      link: "/properties",
    },
    {
      id: "learn",
      label: "Research your area",
      desc: "Learn how to choose the right neighbourhood",
      action: "module",
      link: "/education/relocating",
    },
    {
      id: "move",
      label: "Plan your move",
      desc: "Contact an agent who knows your destination",
      action: "agent",
      link: "/find-agents",
    },
  ],
  learning: [
    {
      id: "learn1",
      label: "Start with the basics",
      desc: "Read your first module matched to your interest",
      action: "module",
      link: "/education",
    },
    {
      id: "learn2",
      label: "Go deeper",
      desc: "Read at least 2 modules to build real knowledge",
      action: "module2",
      link: "/education",
    },
    {
      id: "calculate",
      label: "Try the calculator",
      desc: "Understand affordability with real numbers",
      action: "calculator",
      link: "/calculator",
    },
  ],
};

function computeStepProgress(journey, goal) {
  const steps = JOURNEY_STEPS[goal] || [];
  const modulesRead = journey.modules_viewed?.length || 0;
  const propertiesViewed = journey.properties_viewed?.length || 0;
  const calcUsed = !!journey.calculator_used;
  const agentContacted = !!journey.agent_contacted;
  let moduleCount = 0;
  let propertyCount = 0;
  let agentCount = 0;

  return steps.map((step) => {
    let done = false;
    if (step.action === "calculator") done = calcUsed;
    else if (step.action === "module") {
      done = modulesRead >= moduleCount + 1;
      if (done) moduleCount++;
    } else if (step.action === "module2") {
      done = modulesRead >= moduleCount + 1;
      if (done) moduleCount++;
    } else if (step.action === "property") {
      done = propertiesViewed >= propertyCount + 1;
      if (done) propertyCount++;
    } else if (step.action === "property2") {
      done = propertiesViewed >= propertyCount + 1;
      if (done) propertyCount++;
    } else if (step.action === "agent") {
      done = agentContacted;
      if (done) agentCount++;
    } else if (step.action === "agent2") {
      done = agentContacted && agentCount > 0;
    }
    return { ...step, done };
  });
}

function getMissingActions(journey, goal) {
  const req = GOAL_REQUIRED_ACTIONS[goal] || {};
  const modulesRead = journey.modules_viewed?.length || 0;
  const propertiesViewed = journey.properties_viewed?.length || 0;
  const missing = [];
  if (req.calculator && !journey.calculator_used)
    missing.push({
      icon: "🧮",
      label: "Use the affordability calculator",
      why: "This tells you exactly what you can afford — a critical first step that most people skip.",
      link: "/calculator",
    });
  if (req.modules > 0 && modulesRead < req.modules) {
    const needed = req.modules - modulesRead;
    missing.push({
      icon: "📚",
      label: `Read ${needed} more module${needed > 1 ? "s" : ""}`,
      why: "Knowledge prevents expensive mistakes. Most property errors happen because people didn't take 5 minutes to learn.",
      link: "/education",
    });
  }
  if (req.properties > 0 && propertiesViewed < req.properties)
    missing.push({
      icon: "🏠",
      label: "View at least one property listing",
      why: "Seeing real listings helps you understand market pricing and what's actually available.",
      link: "/properties",
    });
  if (req.agent && !journey.agent_contacted)
    missing.push({
      icon: "👤",
      label: "Connect with a verified agent",
      why: "An agent is essential to complete your goal — they handle pricing, marketing, negotiations, and legal steps.",
      link: "/find-agents",
    });
  return missing;
}

// Action-based stage — not reliant on profile score
function getActionStage(journey) {
  const modulesRead = journey.modules_viewed?.length || 0;
  const propertiesViewed = journey.properties_viewed?.length || 0;
  const calcUsed = !!journey.calculator_used;
  const agentContacted = !!journey.agent_contacted;
  if (agentContacted)
    return {
      label: "Active",
      color: "purple",
      desc: "You've taken real steps — keep the momentum going!",
    };
  const score =
    (calcUsed ? 30 : 0) +
    Math.min(modulesRead * 10, 30) +
    Math.min(propertiesViewed * 10, 30);
  if (score >= 60)
    return {
      label: "Ready to Act",
      color: "green",
      desc: "You're well-prepared. Time to make your move.",
    };
  if (score >= 30)
    return {
      label: "Preparing",
      color: "blue",
      desc: "You're making solid progress. Keep completing steps.",
    };
  if (score >= 10)
    return {
      label: "Planning",
      color: "yellow",
      desc: "You're building your knowledge base. Use the tools to advance.",
    };
  return {
    label: "Getting Started",
    color: "gray",
    desc: "Welcome! Complete the steps below to start making real progress.",
  };
}

const STAGE_COLORS = {
  purple: { badge: "bg-purple-100 text-purple-800" },
  green: { badge: "bg-green-100 text-green-800" },
  blue: { badge: "bg-blue-100 text-blue-800" },
  yellow: { badge: "bg-amber-100 text-amber-800" },
  gray: { badge: "bg-gray-100 text-gray-700" },
};

// Rich recommendations: what / why / what next
function buildRecommendations(journey) {
  const recs = [];
  const warns = [];
  const goal = journey.goal;
  const answers = journey.answers || {};
  const calcUsed = journey.calculator_used;
  const agentContacted = journey.agent_contacted;
  const modulesRead = journey.modules_viewed?.length || 0;
  const propertiesViewed = journey.properties_viewed?.length || 0;

  if (goal === "buying") {
    const budget = parseInt(answers.budget) || 0;
    const income = parseInt(answers.monthlyIncome) || 0;
    if (budget && income && budget * 0.007 > income * 0.3)
      warns.push({
        title: "⚠️ Budget may exceed your income",
        message: `Your estimated monthly bond (~R${Math.round(budget * 0.007).toLocaleString()}) exceeds 30% of income (~R${Math.round(income * 0.3).toLocaleString()}). Banks may decline your application.`,
        action: "Recalculate with accurate income",
        link: "/calculator",
      });
    if (answers.deposit === "No, not yet")
      warns.push({
        title: "⚠️ No deposit saved",
        message:
          "Banks require at least 10% deposit. Without it, you're unlikely to qualify for a home loan. Start saving before applying.",
        action: "Learn about deposits",
        link: "/education/first-time-buyers/what-is-deposit",
      });
    if (!calcUsed)
      recs.push({
        priority: "high",
        emoji: "🧮",
        title: "Check your affordability first",
        why: "Without knowing your real budget, you risk falling in love with properties you can't afford.",
        what: "Use our calculator to get your exact monthly repayment and maximum loan amount.",
        next: "You'll browse properties confidently within your real budget.",
        link: "/calculator",
        action: "Use Calculator",
      });
    if (modulesRead === 0)
      recs.push({
        priority: "high",
        emoji: "📚",
        title: "Learn before you buy",
        why: "Most first-time buyers make costly mistakes because they didn't understand the process.",
        what: "Read our 5-minute home loan module — it takes less than 5 minutes.",
        next: "You'll know exactly how bonds work, what approval requires, and what to expect.",
        link: "/education/first-time-buyers/what-is-home-loan",
        action: "Read Module",
      });
    if (propertiesViewed === 0)
      recs.push({
        priority: "high",
        emoji: "🏠",
        title: "Start exploring properties",
        why: "You need to see real listings to understand pricing and availability in your area.",
        what: "Browse properties filtered for buying, in your area and budget.",
        next: "Every property you view is tracked and refines your guidance.",
        link: "/properties?listingType=For+Sale",
        action: "Browse Properties",
      });
    if (!agentContacted)
      recs.push({
        priority: "medium",
        emoji: "👤",
        title: "Connect with a verified agent",
        why: "Agents have access to off-market listings and guide the offer process.",
        what: "Browse verified agents and send an enquiry.",
        next: "Get personalised guidance and find your property faster.",
        link: "/find-agents",
        action: "Find Agents",
      });
  }

  if (goal === "renting") {
    const income = parseInt(answers.monthlyIncome) || 0;
    const expenses = parseInt(answers.monthlyExpenses) || 0;
    if (income > 0 && (income - expenses) * 0.3 < 3000)
      warns.push({
        title: "⚠️ Very tight rental budget",
        message: `Your safe rent ceiling is R${Math.round((income - expenses) * 0.3).toLocaleString()}. Consider room-sharing or increasing income before committing to a solo rental.`,
        action: "Calculate rent budget",
        link: "/calculator",
      });
    if (!calcUsed)
      recs.push({
        priority: "high",
        emoji: "🧮",
        title: "Calculate your safe rent limit",
        why: "Overspending on rent is the #1 financial mistake renters make. Know your ceiling first.",
        what: "Use the rent calculator to get your safe, max, and danger-zone rent amounts.",
        next: "You'll filter listings with confidence and never overcommit.",
        link: "/calculator",
        action: "Use Rent Calculator",
      });
    if (propertiesViewed === 0)
      recs.push({
        priority: "high",
        emoji: "🏠",
        title: "Browse rental listings",
        why: "Seeing real listings in your area gives you a realistic picture of the market.",
        what: `Filter rentals by your area${answers.preferredArea ? ` (${answers.preferredArea})` : ""} and property type.`,
        next: "Each listing you view helps calibrate your expectations.",
        link: "/properties?listingType=For+Rent",
        action: "Browse Rentals",
      });
    recs.push({
      priority: "medium",
      emoji: "📚",
      title: "Know your rights as a tenant",
      why: "Many renters sign leases without understanding their rights or spotting red flags.",
      what: "Read our tenant rights and deposit guide modules.",
      next: "You'll be protected from scams and unfair contract terms.",
      link: "/education/renting/tenants-rights-south-africa",
      action: "Read Module",
    });
  }

  if (goal === "selling") {
    if (answers.propertyCondition === "Needs major repairs")
      warns.push({
        title: "⚠️ Major repairs may cost you",
        message:
          "Properties needing major repairs sell 15–25% below market value. Fixing issues before listing can significantly increase what you receive.",
        action: "Learn what improves sale price",
        link: "/education/sellers/prepare-before-selling",
      });
    if (!calcUsed)
      recs.push({
        priority: "high",
        emoji: "🧮",
        title: "Calculate your realistic selling price",
        why: "Overpricing is the #1 mistake sellers make — it delays the sale and eventually forces a lower price.",
        what: "Use our selling calculator to get a range based on condition and urgency.",
        next: "You'll list at the right price and attract serious buyers from day one.",
        link: "/calculator",
        action: "Use Calculator",
      });
    recs.push({
      priority: "high",
      emoji: "📚",
      title: "Learn why overpricing kills sales",
      why: "Properties that sit too long become stigmatised — buyers wonder what's wrong with them.",
      what: "Read our short pricing mistakes module.",
      next: "Avoid the most common and costly seller error.",
      link: "/education/sellers/mistakes-when-overpricing",
      action: "Read Module",
    });
    if (!agentContacted)
      recs.push({
        priority: "high",
        emoji: "👤",
        title: "Find a verified agent",
        why: "Agents have buyer databases, negotiation skills, and marketing reach that private sellers don't.",
        what: "Browse our verified agents and select one who knows your area.",
        next: "Your agent handles viewings, offers, and the legal process.",
        link: "/find-agents",
        action: "Find Agents",
      });
  }

  if (goal === "investing") {
    if (answers.experience === "First time investor")
      warns.push({
        title: "⚠️ First-time investor risk",
        message:
          "Many first-time investors lose money chasing cheap properties without analysing the numbers. Education and calculation are non-negotiable.",
        action: "Learn investment basics",
        link: "/education/investors/how-property-makes-money",
      });
    if (!calcUsed)
      recs.push({
        priority: "high",
        emoji: "🧮",
        title: "Run the investment numbers first",
        why: "A cheap-looking property may have terrible yield or negative cash flow. Numbers never lie.",
        what: "Use our investment calculator to check yield, cash flow, and ROI.",
        next: "You'll only look at deals that make real financial sense.",
        link: "/calculator",
        action: "Use Calculator",
      });
    recs.push({
      priority: "high",
      emoji: "📚",
      title: "Understand rental yield basics",
      why: "Rental yield tells you if your investment makes money. Most beginners skip this.",
      what: "Read our 5-minute rental yield module.",
      next: "You'll be able to analyse any property investment in minutes.",
      link: "/education/investors/rental-yield-basics",
      action: "Read Module",
    });
    if (propertiesViewed === 0)
      recs.push({
        priority: "medium",
        emoji: "🏠",
        title: "Find investment properties",
        why: "The right investment property has strong rental demand, low vacancy, and solid yield.",
        what: "Browse properties and look for ones with good rental potential.",
        next: "Each property you view sharpens your deal-spotting skills.",
        link: "/properties?listingType=For+Sale",
        action: "Browse Properties",
      });
  }

  if (goal === "relocating") {
    if (!calcUsed)
      recs.push({
        priority: "high",
        emoji: "🧮",
        title: "Calculate relocation costs first",
        why: "Moving to an unfamiliar city without knowing costs leads to financial stress within weeks.",
        what: "Our calculator estimates housing, food, transport, and utilities for your destination.",
        next: "You'll know exactly what income you need to live comfortably.",
        link: "/calculator",
        action: "Use Calculator",
      });
    if (propertiesViewed === 0)
      recs.push({
        priority: "high",
        emoji: "🏠",
        title: "Explore your destination",
        why: "The more listings you view, the better you understand realistic prices and neighbourhoods.",
        what: "Browse available properties in your target area.",
        next: "Build a shortlist before you visit — saves time and travel costs.",
        link: "/properties",
        action: "Browse Properties",
      });
    recs.push({
      priority: "medium",
      emoji: "📚",
      title: "Learn how to choose the right area",
      why: "The wrong neighbourhood can affect your commute, safety, lifestyle, and property value.",
      what: "Read our area selection guide.",
      next: "A clear framework for evaluating neighbourhoods remotely.",
      link: "/education/relocating/choose-right-area",
      action: "Read Module",
    });
  }

  if (goal === "learning") {
    recs.push({
      priority: "high",
      emoji: "📚",
      title: "Start learning now",
      why: "Property knowledge takes time. The sooner you start, the better prepared you'll be when the time comes.",
      what: "Browse modules by category — choose what interests you most.",
      next: "Every module brings you closer to confident property decisions.",
      link: "/education",
      action: "Browse Modules",
    });
    recs.push({
      priority: "medium",
      emoji: "🧮",
      title: "Try the calculator",
      why: "Even if you're just learning, running real numbers makes concepts concrete.",
      what: "Try the buying or renting calculator with example numbers.",
      next: "You'll have a concrete sense of affordability before you ever need it.",
      link: "/calculator",
      action: "Try Calculator",
    });
  }

  return { recs, warns };
}

export default function MyJourneyPage() {
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [properties, setProperties] = useState([]);

  useEffect(() => {
    loadJourney();
  }, []);

  const loadJourney = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      let email = null;
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          email = JSON.parse(storedUser).email;
        } catch {}
      }
      if (!email) email = localStorage.getItem("journeyEmail");
      if (!email) {
        window.location.href = "/journey-tracker";
        return;
      }
      const response = await fetch(
        `/api/journey?email=${encodeURIComponent(email)}`,
      );
      if (!response.ok) throw new Error("Failed");
      const data = await response.json();
      if (!data.journey) {
        window.location.href = "/journey-tracker";
        return;
      }
      setJourney(data.journey);
      localStorage.setItem("journeyCache", JSON.stringify(data.journey));
      localStorage.setItem("journeyEmail", email);
      loadProperties(data.journey);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadProperties = async (jd) => {
    try {
      const res = await fetch("/api/listings?status=active");
      if (!res.ok) return;
      const data = await res.json();
      const filtered = (data.listings || [])
        .filter((l) => {
          if (jd.goal === "renting") return l.listing_type === "For Rent";
          if (jd.goal === "buying" || jd.goal === "investing") {
            const budget = parseInt(jd.answers?.budget) || 0;
            if (budget > 0 && l.price > budget * 1.2) return false;
            const area = jd.answers?.preferredArea || jd.answers?.area;
            if (area && !l.location.toLowerCase().includes(area.toLowerCase()))
              return false;
          }
          return true;
        })
        .slice(0, 3);
      setProperties(filtered);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div
              className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full mx-auto mb-4"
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

  if (!journey) return null;

  const goal = journey.goal;
  const GOAL_LABELS = {
    buying: "🏠 Buying",
    renting: "🔑 Renting",
    selling: "🏷️ Selling",
    investing: "📈 Investing",
    relocating: "🗺️ Relocating",
    learning: "💡 Learning",
  };
  const goalLabel = GOAL_LABELS[goal] || goal;

  const actionStage = getActionStage(journey);
  const stageColors = STAGE_COLORS[actionStage.color];
  const stepsWithStatus = computeStepProgress(journey, goal);
  const completedSteps = stepsWithStatus.filter((s) => s.done).length;
  const missingActions = getMissingActions(journey, goal);
  const { recs, warns } = buildRecommendations(journey);
  const viewedModuleDetails = (journey.modules_viewed || [])
    .map(findModuleById)
    .filter(Boolean);

  const modulesRead = journey.modules_viewed?.length || 0;
  const propertiesViewed = journey.properties_viewed?.length || 0;
  const calcUsed = !!journey.calculator_used;
  const agentContacted = !!journey.agent_contacted;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white font-inter">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* ── Header ────────────────────────────────────────────────────────── */}
          <div className="mb-6">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
              <div>
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {goalLabel} Journey
                  </h1>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${stageColors.badge}`}
                  >
                    {actionStage.label}
                  </span>
                </div>
                <p className="text-gray-500 text-sm">{actionStage.desc}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => loadJourney(true)}
                  disabled={refreshing}
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    style={
                      refreshing
                        ? { animation: "spin 0.8s linear infinite" }
                        : {}
                    }
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  {refreshing ? "Refreshing…" : "Refresh"}
                </button>
                <a
                  href="/journey-tracker"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg"
                >
                  ← Update Goal
                </a>
              </div>
            </div>
            <NextStepBanner />
          </div>

          {/* ── Action Summary ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              {
                label: "Calculator",
                done: calcUsed,
                value: calcUsed ? "Used ✓" : "Not yet",
                link: "/calculator",
              },
              {
                label: "Modules Read",
                done: modulesRead > 0,
                value: modulesRead > 0 ? `${modulesRead} read` : "0 read",
                link: "/education",
              },
              {
                label: "Properties Viewed",
                done: propertiesViewed > 0,
                value:
                  propertiesViewed > 0
                    ? `${propertiesViewed} viewed`
                    : "0 viewed",
                link: "/properties",
              },
              {
                label: "Agent Contacted",
                done: agentContacted,
                value: agentContacted ? "Done ✓" : "Not yet",
                link: "/find-agents",
              },
            ].map((card, i) => (
              <a
                key={i}
                href={card.done ? "#" : card.link}
                onClick={card.done ? (e) => e.preventDefault() : undefined}
                className={`block p-4 rounded-2xl border transition-all ${card.done ? "bg-green-50 border-green-200 cursor-default" : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm"}`}
              >
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                  {card.label}
                </p>
                <p
                  className={`text-base font-bold ${card.done ? "text-green-700" : "text-gray-400"}`}
                >
                  {card.value}
                </p>
                {!card.done && (
                  <p className="text-xs text-blue-500 mt-0.5 font-medium">
                    Tap to complete →
                  </p>
                )}
              </a>
            ))}
          </div>

          {/* ── Intelligence Scoring Panel ────────────────────────────────── */}
          {((journey.lead_quality_score || 0) > 0 ||
            (journey.max_affordable_price || 0) > 0) && (
            <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">⚡</span>
                <h2 className="text-base font-bold text-gray-900">
                  Journey Intelligence
                </h2>
                <span className="text-xs text-gray-400 ml-auto">
                  Updated in real-time
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Lead Quality */}
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p
                    className={`text-2xl font-bold ${(journey.lead_quality_score || 0) >= 70 ? "text-red-600" : (journey.lead_quality_score || 0) >= 40 ? "text-amber-600" : "text-blue-600"}`}
                  >
                    {journey.lead_quality_score || 0}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Lead Quality</p>
                </div>
                {/* Intent */}
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p
                    className={`text-sm font-bold mt-1 ${(journey.intent_label || "") === "HOT" ? "text-red-600" : (journey.intent_label || "") === "WARM" ? "text-amber-600" : "text-blue-600"}`}
                  >
                    {journey.intent_label === "HOT"
                      ? "🔥 HOT"
                      : journey.intent_label === "WARM"
                        ? "🌡️ WARM"
                        : "❄️ COLD"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Intent</p>
                </div>
                {/* Readiness */}
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p
                    className={`text-2xl font-bold ${(journey.readiness_score || 0) >= 70 ? "text-green-600" : (journey.readiness_score || 0) >= 40 ? "text-amber-600" : "text-blue-600"}`}
                  >
                    {journey.readiness_score || 0}%
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Readiness</p>
                </div>
                {/* Max Affordable */}
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-sm font-bold text-gray-800 mt-0.5 leading-tight">
                    {(journey.max_affordable_price || 0) > 0
                      ? `R${(journey.max_affordable_price / 1000).toFixed(0)}k`
                      : "—"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Max Budget</p>
                </div>
              </div>
              {/* Score breakdown */}
              {(journey.intent_score || 0) +
                (journey.behavior_score || 0) +
                (journey.timing_score || 0) >
                0 && (
                <div className="mt-3 flex flex-wrap gap-2 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    Intent:{" "}
                    <strong className="text-gray-600">
                      {journey.intent_score || 0}
                    </strong>
                  </span>
                  <span className="text-xs text-gray-400">
                    Behavior:{" "}
                    <strong className="text-gray-600">
                      {journey.behavior_score || 0}
                    </strong>
                  </span>
                  <span className="text-xs text-gray-400">
                    Timing:{" "}
                    <strong className="text-gray-600">
                      {journey.timing_score || 0}
                    </strong>
                  </span>
                  {journey.affordability_status &&
                    journey.affordability_status !== "unknown" && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ml-auto ${journey.affordability_status === "safe" ? "bg-green-100 text-green-700" : journey.affordability_status === "stretch" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}
                      >
                        {journey.affordability_status}
                      </span>
                    )}
                </div>
              )}
            </div>
          )}

          {/* ── Step-by-Step Plan ─────────────────────────────────────────── */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Your Step-by-Step Plan
                </h2>
                <p className="text-sm text-gray-500">
                  {completedSteps === 0
                    ? "You're making progress — here is what to do next."
                    : `${completedSteps} of ${stepsWithStatus.length} steps completed. You are making progress.`}
                </p>
              </div>
              <div className="flex gap-1.5">
                {stepsWithStatus.map((s, i) => (
                  <div
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full ${s.done ? "bg-green-500" : i === completedSteps ? "bg-blue-500" : "bg-gray-200"}`}
                  ></div>
                ))}
              </div>
            </div>
            <div className="space-y-2.5">
              {stepsWithStatus.map((step, i) => {
                const isCurrent = !step.done && i === completedSteps;
                return (
                  <div
                    key={step.id}
                    className={`flex items-start gap-3 p-4 rounded-xl transition-all ${step.done ? "bg-green-50 border border-green-100" : isCurrent ? "bg-blue-50 border-2 border-blue-300" : "bg-gray-50 border border-gray-100"}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${step.done ? "bg-green-500 text-white" : isCurrent ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-400"}`}
                    >
                      {step.done ? (
                        <svg
                          className="w-4 h-4"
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
                        i + 1
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className={`font-semibold text-sm ${step.done ? "text-green-800" : isCurrent ? "text-blue-900" : "text-gray-400"}`}
                        >
                          {step.label}
                        </p>
                        {isCurrent && (
                          <span className="text-blue-600 text-xs font-bold">
                            ← Next step
                          </span>
                        )}
                        {step.done && (
                          <span className="text-green-600 text-xs font-bold">
                            Done ✓
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${step.done ? "text-green-600" : isCurrent ? "text-blue-700" : "text-gray-400"}`}
                      >
                        {step.desc}
                      </p>
                    </div>
                    {isCurrent && (
                      <a
                        href={step.link}
                        className="flex-shrink-0 bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Go →
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Missing Actions ────────────────────────────────────────────── */}
          {missingActions.length > 0 && (
            <div className="bg-white border-2 border-amber-200 rounded-2xl p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                Here's what you still need to complete
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Complete these steps to advance your journey stage.
              </p>
              <div className="space-y-3">
                {missingActions.map((item, i) => (
                  <div
                    key={i}
                    className="bg-amber-50 border border-amber-200 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl flex-shrink-0">{item.icon}</span>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 text-sm mb-1">
                          {item.label}
                        </p>
                        <p className="text-xs text-gray-600 mb-2">
                          <strong>Why:</strong> {item.why}
                        </p>
                        <a
                          href={item.link}
                          className="inline-block bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-amber-700 transition-colors"
                        >
                          Do this now →
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Risk Alerts ────────────────────────────────────────────────── */}
          {warns.length > 0 && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-6">
              <h2 className="text-lg font-bold text-red-900 mb-4">
                Risk Alerts
              </h2>
              <div className="space-y-3">
                {warns.map((w, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl p-4 border border-red-200"
                  >
                    <p className="font-bold text-red-900 mb-1.5 text-sm">
                      {w.title}
                    </p>
                    <p className="text-sm text-red-700 mb-3">{w.message}</p>
                    {w.action && w.link && (
                      <a
                        href={w.link}
                        className="inline-block bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors"
                      >
                        {w.action} →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Intelligent Recommendations (What/Why/What Next) ──────────── */}
          {recs.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5">
                Intelligent Recommendations
              </h2>
              <div className="space-y-4">
                {recs.map((rec, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-5 border ${rec.priority === "high" ? "bg-blue-50 border-blue-200" : "bg-gray-50 border-gray-200"}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl flex-shrink-0">
                        {rec.emoji}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <p className="font-bold text-gray-900 text-sm">
                            {rec.title}
                          </p>
                          {rec.priority === "high" && (
                            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                              Priority
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 mb-1">
                          <strong className="text-gray-800">
                            Why this matters:
                          </strong>{" "}
                          {rec.why}
                        </p>
                        <p className="text-xs text-gray-600 mb-1">
                          <strong className="text-gray-800">What to do:</strong>{" "}
                          {rec.what}
                        </p>
                        <p className="text-xs text-gray-600 mb-3">
                          <strong className="text-gray-800">
                            What happens next:
                          </strong>{" "}
                          {rec.next}
                        </p>
                        <a
                          href={rec.link}
                          className="inline-block bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          {rec.action} →
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Modules Read ───────────────────────────────────────────────── */}
          {viewedModuleDetails.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  📚 Modules You've Read
                </h2>
                <a
                  href="/education"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Browse More →
                </a>
              </div>
              <div className="space-y-2">
                {viewedModuleDetails.map((mod) => (
                  <a
                    key={mod.id}
                    href={mod.link}
                    className="flex items-center justify-between p-3 bg-green-50 border border-green-100 rounded-xl hover:border-green-300 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-3.5 h-3.5 text-white"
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
                      <div>
                        <p className="text-sm font-semibold text-gray-900 group-hover:text-green-800">
                          {mod.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {mod.categoryTitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-green-600 font-medium flex-shrink-0">
                      Re-read →
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ── Properties Viewed ──────────────────────────────────────────── */}
          {(journey.properties_viewed?.length || 0) > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  🏠 Properties You've Viewed
                </h2>
                <a
                  href="/properties"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Browse More →
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                {(journey.properties_viewed || []).map((propertyId) => (
                  <a
                    key={propertyId}
                    href={`/properties/${propertyId}`}
                    className="flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:border-blue-300 hover:bg-blue-100 transition-colors"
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
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                      />
                    </svg>
                    Property #{propertyId}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ── Matched Properties ─────────────────────────────────────────── */}
          {properties.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">
                  Properties Matching Your Journey
                </h2>
                <a
                  href="/properties"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All →
                </a>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {properties.map((listing) => (
                  <a
                    key={listing.id}
                    href={`/properties/${listing.id}`}
                    className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-blue-300 hover:shadow-sm transition-all block"
                  >
                    <div className="h-40 bg-gray-100">
                      {listing.image_url ? (
                        <img
                          src={listing.image_url}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg
                            className="w-12 h-12 text-gray-300"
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
                      <span className="bg-white border border-gray-200 rounded-full px-2.5 py-0.5 text-xs text-gray-700 font-medium">
                        {listing.listing_type}
                      </span>
                      <h3 className="text-sm font-bold text-gray-900 mt-2 mb-1 line-clamp-1">
                        {listing.title}
                      </h3>
                      <p className="text-xs text-gray-500 mb-2">
                        {listing.location}
                      </p>
                      <div className="flex gap-3 text-xs text-gray-600 mb-2">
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
          )}
        </div>
      </div>
      <style
        jsx
        global
      >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
