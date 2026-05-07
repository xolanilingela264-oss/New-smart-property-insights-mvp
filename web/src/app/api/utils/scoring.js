/**
 * SPI SCORING ENGINE — server + client shared utility
 * All numeric scoring logic lives here.
 */

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
export const TIMELINE_SCORES = {
  "Within 2 weeks": 95,
  "Within 1 month": 95,
  "1–3 months": 75,
  "3–6 months": 55,
  "Browsing / not sure": 40,
  "Just learning for now": 20,
};

export const INTENT_THRESHOLDS = { HOT: 70, WARM: 40, COLD: 0 };
export const PMS_THRESHOLDS = { TOP_PICK: 85, STRONG: 70, CONSIDER: 50 };

// ─── INTENT SCORE  (I) ──────────────────────────────────────────────────────
// I = 0.25×Budget + 0.20×Area + 0.20×Type + 0.20×Goal + 0.15×Timeline
export function calcIntentScore(journey) {
  const a = journey.answers || {};

  const budget = journey.budget_max > 0 || parseFloat(a.budget) > 0 ? 100 : 0;
  const area =
    journey.location_pref || a.preferredArea || a.destination ? 100 : 0;
  const type =
    journey.property_type_pref || a.propertyType || a.interestType ? 100 : 0;
  const goal = journey.goal ? 100 : 0;
  const timeline = TIMELINE_SCORES[journey.timeline || a.timeline || ""] || 0;

  const score = Math.round(
    0.25 * budget + 0.2 * area + 0.2 * type + 0.2 * goal + 0.15 * timeline,
  );
  return Math.min(score, 100);
}

// ─── BEHAVIOR SCORE  (B) ────────────────────────────────────────────────────
// views_score = min(views × 8, 32)  |  top_pick_click +25  |  return_visit +20  |  time_spent min(s×0.05, 23)
export function calcBehaviorScore(journey, extraContext = {}) {
  const views = (journey.properties_viewed || []).length;
  const viewsScore = Math.min(views * 8, 32);

  const actions = Array.isArray(journey.actions_taken)
    ? journey.actions_taken
    : [];
  const hasTopPickClick = actions.some((a) => a.type === "top_pick_click");
  const isReturnVisit =
    extraContext.isReturnVisit ||
    actions.filter((a) => a.type === "session").length > 1;
  const timeSpentSeconds =
    extraContext.timeSpentSeconds ||
    actions.reduce((sum, a) => sum + (a.seconds || 0), 0);

  const topPickBonus = hasTopPickClick ? 25 : 0;
  const returnBonus = isReturnVisit ? 20 : 0;
  const timeBonus = Math.min(timeSpentSeconds * 0.05, 23);

  // Extra: calculator used, modules completed
  const calcBonus = journey.calculator_used ? 10 : 0;
  const moduleBonus = Math.min((journey.modules_viewed || []).length * 2, 10);

  const score = Math.round(
    viewsScore +
      topPickBonus +
      returnBonus +
      timeBonus +
      calcBonus +
      moduleBonus,
  );
  return Math.min(score, 100);
}

// ─── TIMING SCORE  (T) ──────────────────────────────────────────────────────
export function calcTimingScore(journey) {
  const a = journey.answers || {};
  const timeline = journey.timeline || a.timeline || "";
  let base = TIMELINE_SCORES[timeline] || 40;

  const actions = Array.isArray(journey.actions_taken)
    ? journey.actions_taken
    : [];
  // fast actions: multiple actions in same session
  if (actions.length >= 3) base = Math.min(base + 10, 100);
  // repeat actions: same type taken more than once
  const types = actions.map((a) => a.type);
  const hasRepeat = types.length !== new Set(types).size;
  if (hasRepeat) base = Math.min(base + 10, 100);

  return Math.min(base, 100);
}

// ─── LEAD QUALITY SCORE  (LQ) ──────────────────────────────────────────────
// LQ = 0.4×I + 0.4×B + 0.2×T
export function calcLeadQuality(intentScore, behaviorScore, timingScore) {
  const lq = Math.round(
    0.4 * intentScore + 0.4 * behaviorScore + 0.2 * timingScore,
  );
  return Math.min(lq, 100);
}

export function getIntentLabel(lq) {
  if (lq >= INTENT_THRESHOLDS.HOT) return "HOT";
  if (lq >= INTENT_THRESHOLDS.WARM) return "WARM";
  return "COLD";
}

// ─── AFFORDABILITY ENGINE ────────────────────────────────────────────────────
export function calcAffordability(
  income,
  expenses,
  deposit = 0,
  interestRate = 11.5,
  loanTermYears = 20,
) {
  const netIncome = income - expenses;
  const maxRepayment = netIncome * 0.3;
  const mr = interestRate / 100 / 12;
  const n = loanTermYears * 12;
  const loanFactor = mr === 0 ? n : (1 - Math.pow(1 + mr, -n)) / mr;
  const maxLoan = maxRepayment * loanFactor;
  const maxAffordablePrice = Math.round(maxLoan + deposit);

  let affordabilityStatus = "unknown";
  if (netIncome <= 0) affordabilityStatus = "risky";
  else if (maxAffordablePrice > 0) {
    const debtRatio = maxRepayment / netIncome;
    if (debtRatio <= 0.28) affordabilityStatus = "safe";
    else if (debtRatio <= 0.35) affordabilityStatus = "stretch";
    else affordabilityStatus = "risky";
  }

  return {
    maxAffordablePrice,
    affordabilityStatus,
    maxRepayment: Math.round(maxRepayment),
    netIncome: Math.round(netIncome),
  };
}

// ─── PROPERTY MATCH SCORE  (PMS) ────────────────────────────────────────────
// PMS = 0.35×BudgetMatch + 0.30×AreaMatch + 0.20×TypeMatch + 0.15×GoalMatch
export function calcPropertyMatchScore(listing, journey) {
  const price = parseFloat(listing.price) || 0;
  const maxPrice = parseFloat(journey.max_affordable_price) || 0;
  const budgetMax =
    parseFloat(journey.budget_max) ||
    parseFloat((journey.answers || {}).budget) ||
    0;
  const effectiveBudget = maxPrice || budgetMax;

  // Budget match — 0–100
  let budgetMatch = 0;
  if (effectiveBudget > 0) {
    if (price <= effectiveBudget * 0.85) budgetMatch = 100;
    else if (price <= effectiveBudget) budgetMatch = 75;
    else if (price <= effectiveBudget * 1.1) budgetMatch = 40;
    else budgetMatch = 0;
  } else {
    budgetMatch = 60; // no budget info, neutral
  }

  // Area match — 0–100
  const locationPref = (
    journey.location_pref ||
    (journey.answers || {}).preferredArea ||
    ""
  ).toLowerCase();
  const listingLocation = (listing.location || "").toLowerCase();
  let areaMatch = 0;
  if (!locationPref) {
    areaMatch = 60; // neutral
  } else if (
    listingLocation.includes(locationPref) ||
    locationPref.split(",").some((p) => listingLocation.includes(p.trim()))
  ) {
    areaMatch = 100;
  } else {
    // partial city match (first word)
    const prefCity = locationPref.split(",")[0].trim();
    areaMatch = listingLocation.includes(prefCity) ? 60 : 20;
  }

  // Type match — 0–100
  const typePref = (
    journey.property_type_pref ||
    (journey.answers || {}).propertyType ||
    ""
  ).toLowerCase();
  const listingType = (listing.property_type || "").toLowerCase();
  let typeMatch = 0;
  if (!typePref) typeMatch = 60;
  else if (listingType === typePref) typeMatch = 100;
  else typeMatch = 30;

  // Goal match — 0–100
  const goal = journey.goal || "";
  const lt = (listing.listing_type || "").toLowerCase();
  let goalMatch = 0;
  if (goal === "buying" || goal === "investing")
    goalMatch = lt.includes("sale") ? 100 : 20;
  else if (goal === "renting") goalMatch = lt.includes("rent") ? 100 : 20;
  else if (goal === "selling")
    goalMatch = 50; // sellers viewing any listing
  else goalMatch = 60;

  const pms = Math.round(
    0.35 * budgetMatch + 0.3 * areaMatch + 0.2 * typeMatch + 0.15 * goalMatch,
  );
  return Math.min(pms, 100);
}

export function getPmsLabel(pms) {
  if (pms >= PMS_THRESHOLDS.TOP_PICK)
    return { label: "🔥 Top Pick", color: "red" };
  if (pms >= PMS_THRESHOLDS.STRONG)
    return { label: "⭐ Strong Match", color: "amber" };
  if (pms >= PMS_THRESHOLDS.CONSIDER)
    return { label: "⚡ Consider", color: "blue" };
  return null;
}

// ─── SMART LEAD TRIGGER ─────────────────────────────────────────────────────
// Primary: LQ ≥ 70 AND PMS ≥ 80 AND affordable
// Secondary: viewed 3+ properties  |  return visit + strong match
export function shouldTriggerSmartLead(lq, pms, isAffordable, journey) {
  const propertiesViewed = (journey.properties_viewed || []).length;

  const primaryTrigger = lq >= 70 && pms >= 80 && isAffordable;
  const secondaryViewTrigger = propertiesViewed >= 3 && lq >= 50;
  const actions = Array.isArray(journey.actions_taken)
    ? journey.actions_taken
    : [];
  const isReturnVisit = actions.filter((a) => a.type === "session").length > 1;
  const returnStrongTrigger = isReturnVisit && pms >= 70 && lq >= 55;

  if (primaryTrigger)
    return { trigger: true, reason: "Primary: LQ≥70, PMS≥80, affordable" };
  if (secondaryViewTrigger)
    return {
      trigger: true,
      reason: `Secondary: ${propertiesViewed} properties viewed`,
    };
  if (returnStrongTrigger)
    return { trigger: true, reason: "Secondary: Return visit + strong match" };
  return { trigger: false, reason: null };
}

// ─── GUIDANCE ENGINE ─────────────────────────────────────────────────────────
export function generateGuidance(journey, currentProperty = null) {
  const steps = [];
  const completed = [];
  const avoid = [];

  const hasCalc = journey.calculator_used;
  const viewedCount = (journey.properties_viewed || []).length;
  const contactedAgent = journey.agent_contacted;
  const modulesCount = (journey.modules_viewed || []).length;
  const lq = journey.lead_quality_score || 0;
  const readiness = journey.readiness_score || 0;
  const maxPrice = parseFloat(journey.max_affordable_price) || 0;

  // Where am I?
  let stage = "Exploring";
  if (readiness >= 80 || lq >= 70) stage = "Ready to Act";
  else if (readiness >= 55 || lq >= 50) stage = "Preparing";
  else if (readiness >= 30) stage = "Planning";

  // What should I do next? (NO REPETITION)
  if (!hasCalc) {
    steps.push({
      action: "Check your affordability",
      link: "/calculator",
      priority: 1,
      icon: "🧮",
    });
  } else {
    completed.push("Affordability calculated");
  }

  if (hasCalc && viewedCount === 0) {
    steps.push({
      action: "Explore matching properties",
      link: "/properties",
      priority: 2,
      icon: "🏠",
    });
  } else if (viewedCount > 0) {
    completed.push(
      `${viewedCount} propert${viewedCount === 1 ? "y" : "ies"} viewed`,
    );
  }

  if (modulesCount === 0) {
    steps.push({
      action: "Read a quick guide on your goal",
      link: "/education",
      priority: 3,
      icon: "📚",
    });
  } else {
    completed.push(
      `${modulesCount} module${modulesCount === 1 ? "" : "s"} completed`,
    );
  }

  if (viewedCount >= 1 && hasCalc && !contactedAgent) {
    if (currentProperty && maxPrice > 0) {
      const price = parseFloat(currentProperty.price) || 0;
      if (price <= maxPrice) {
        steps.unshift({
          action: "You can afford this — contact the agent",
          link: "#contact",
          priority: 0,
          icon: "✅",
          highlight: true,
        });
      } else {
        avoid.push(
          `This property (R${price.toLocaleString()}) is above your max budget of R${maxPrice.toLocaleString()}`,
        );
        steps.push({
          action: "Browse cheaper alternatives",
          link: "/properties",
          priority: 1,
          icon: "🔍",
        });
      }
    } else {
      steps.push({
        action: "Connect with an agent",
        link: "/find-agents",
        priority: 2,
        icon: "🤝",
      });
    }
  }

  if (contactedAgent) {
    completed.push("Agent contacted");
  }

  if (lq < 40 && modulesCount < 2) {
    steps.push({
      action: "Build your property knowledge first",
      link: "/education",
      priority: 4,
      icon: "💡",
    });
  }

  // Sort by priority, remove duplicates
  const uniqueSteps = steps
    .filter((s, i, arr) => arr.findIndex((x) => x.action === s.action) === i)
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 3);

  return { stage, steps: uniqueSteps, completed, avoid, lq, readiness };
}

// ─── READINESS SCORE (existing logic, consolidated) ─────────────────────────
export function calcReadinessScore(goal, answers = {}) {
  let score = 0;
  if (goal === "buying") {
    const budget = parseInt(answers.budget) || 0;
    const income = parseInt(answers.monthlyIncome) || 0;
    if (budget && income)
      score += income * 0.3 * 12 >= budget * 0.007 * 12 ? 30 : 10;
    if (answers.deposit === "Yes, I have 10% or more saved") score += 25;
    else if (answers.deposit === "Partially — less than 10% saved") score += 15;
    else score += 5;
    if (answers.foundProperty === "Yes, I have found one") score += 20;
    else score += 5;
    if (answers.timeline === "Within 1 month") score += 15;
    else if (answers.timeline === "1–3 months") score += 10;
    else score += 5;
    if (answers.preferredArea) score += 10;
  } else if (goal === "renting") {
    const income = parseInt(answers.monthlyIncome) || 0;
    const expenses = parseInt(answers.monthlyExpenses) || 0;
    if (income > 0) score += 20;
    if (expenses > 0) score += 10;
    if ((income - expenses) * 0.3 > 0) score += 20;
    if (answers.preferredArea) score += 15;
    if (
      answers.timeline === "Within 2 weeks" ||
      answers.timeline === "Within 1 month"
    )
      score += 20;
    else if (answers.timeline) score += 10;
  } else if (goal === "selling") {
    score += 40;
    if (answers.agentStatus === "Yes, I have an agent") score += 35;
    else if (answers.agentStatus === "No, looking for one") score += 10;
    if (
      answers.propertyCondition === "Excellent — move-in ready" ||
      answers.propertyCondition === "Good — minor cosmetic work needed"
    )
      score += 15;
    if (answers.urgency) score += 10;
  } else if (goal === "investing") {
    if (answers.experience === "Experienced investor (3+ properties)")
      score += 50;
    else if (answers.experience === "Some experience (1–2 properties)")
      score += 30;
    else score += 10;
    if (parseInt(answers.budget) > 0) score += 20;
    if (answers.strategy) score += 15;
    if (answers.preferredArea || answers.area) score += 15;
  } else if (goal === "relocating") {
    score += 20;
    if (answers.destination) score += 20;
    if (
      answers.timeline === "Within 1 month" ||
      answers.timeline === "1–3 months"
    )
      score += 20;
    if (answers.rentOrBuy !== "Not sure yet" && answers.rentOrBuy) score += 25;
    if (answers.budget) score += 15;
  } else if (goal === "learning") {
    score += 20;
    if (answers.interest) score += 40;
    if (
      answers.actionTimeline &&
      answers.actionTimeline !== "Just learning for now"
    )
      score += 30;
    else if (answers.actionTimeline) score += 10;
  }
  return Math.min(score, 100);
}
