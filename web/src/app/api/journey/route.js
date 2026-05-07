import sql from "@/app/api/utils/sql";
import {
  calcIntentScore,
  calcBehaviorScore,
  calcTimingScore,
  calcLeadQuality,
  getIntentLabel,
  calcAffordability,
  calcReadinessScore,
  generateGuidance,
} from "@/app/api/utils/scoring";

function parseJsonField(field, fallback) {
  if (!field) return fallback;
  if (typeof field === "object") return field;
  try {
    return JSON.parse(field);
  } catch {
    return fallback;
  }
}

function enrichJourney(row) {
  if (!row) return null;
  return {
    ...row,
    answers: parseJsonField(row.answers, {}),
    actions_taken: parseJsonField(row.actions_taken, []),
    modules_viewed: Array.isArray(row.modules_viewed) ? row.modules_viewed : [],
    properties_viewed: Array.isArray(row.properties_viewed)
      ? row.properties_viewed
      : [],
  };
}

// GET - Fetch user's journey (enriched with scores)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const userId = searchParams.get("userId");

    if (!email && !userId)
      return Response.json(
        { error: "Email or userId required" },
        { status: 400 },
      );

    let rows;
    if (userId) {
      rows =
        await sql`SELECT * FROM journeys WHERE user_id = ${userId} ORDER BY updated_at DESC LIMIT 1`;
    } else {
      rows =
        await sql`SELECT * FROM journeys WHERE email = ${email} ORDER BY updated_at DESC LIMIT 1`;
    }

    if (!rows[0]) return Response.json({ journey: null }, { status: 200 });

    const journey = enrichJourney(rows[0]);

    // Compute scores for client enrichment (cheap, no DB write)
    const intentScore = journey.intent_score || calcIntentScore(journey);
    const behaviorScore = journey.behavior_score || calcBehaviorScore(journey);
    const timingScore = journey.timing_score || calcTimingScore(journey);
    const lq =
      journey.lead_quality_score ||
      calcLeadQuality(intentScore, behaviorScore, timingScore);
    const intentLabel = journey.intent_label || getIntentLabel(lq);
    const guidance = generateGuidance(journey);

    return Response.json(
      {
        journey: {
          ...journey,
          intent_score: intentScore,
          behavior_score: behaviorScore,
          timing_score: timingScore,
          lead_quality_score: lq,
          intent_label: intentLabel,
        },
        guidance,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching journey:", error);
    return Response.json({ error: "Failed to fetch journey" }, { status: 500 });
  }
}

// POST - Create or update journey
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      email,
      userId,
      goal,
      answers,
      stage,
      readiness_score: clientScore,
    } = body;

    if (!goal)
      return Response.json({ error: "Goal is required" }, { status: 400 });

    const readinessScore =
      clientScore !== undefined && clientScore !== null
        ? Math.min(Math.max(parseInt(clientScore) || 0, 0), 100)
        : calcReadinessScore(goal, answers);

    // Check if journey exists
    let existingJourney;
    if (userId) {
      const rows =
        await sql`SELECT id FROM journeys WHERE user_id = ${userId} ORDER BY updated_at DESC LIMIT 1`;
      existingJourney = rows[0];
    } else if (email) {
      const rows =
        await sql`SELECT id FROM journeys WHERE email = ${email} ORDER BY updated_at DESC LIMIT 1`;
      existingJourney = rows[0];
    }

    // Extract financial data from answers for scoring
    const a = answers || {};
    const income = parseFloat(a.monthlyIncome || 0);
    const expenses = parseFloat(a.monthlyExpenses || 0);
    const deposit = parseFloat((a.deposit || "").replace(/\D/g, "")) || 0;
    const affordability =
      income > 0
        ? calcAffordability(income, expenses, deposit)
        : { maxAffordablePrice: 0, affordabilityStatus: "unknown" };

    // Extract preferences for scoring
    const locationPref = a.preferredArea || a.destination || a.area || null;
    const propertyTypePref = a.propertyType || a.interestType || null;
    const timeline = a.timeline || null;
    const budgetMax = parseFloat(a.budget || 0);

    // Compute initial scores from submitted data
    const tempJourney = {
      goal,
      answers: a,
      modules_viewed: [],
      properties_viewed: [],
      actions_taken: [],
      calculator_used: false,
      location_pref: locationPref,
      property_type_pref: propertyTypePref,
      timeline,
      budget_max: budgetMax,
      max_affordable_price: affordability.maxAffordablePrice,
    };
    const intentScore = calcIntentScore(tempJourney);
    const behaviorScore = calcBehaviorScore(tempJourney);
    const timingScore = calcTimingScore(tempJourney);
    const lq = calcLeadQuality(intentScore, behaviorScore, timingScore);
    const intentLabel = getIntentLabel(lq);

    let journey;
    if (existingJourney) {
      const rows = await sql`
        UPDATE journeys SET
          goal = ${goal}, answers = ${JSON.stringify(a)}, stage = ${stage || "exploring"},
          readiness_score = ${readinessScore},
          intent_score = ${intentScore}, behavior_score = ${behaviorScore},
          timing_score = ${timingScore}, lead_quality_score = ${lq}, intent_label = ${intentLabel},
          max_affordable_price = ${affordability.maxAffordablePrice},
          affordability_status = ${affordability.affordabilityStatus},
          income = ${income || 0}, expenses = ${expenses || 0}, budget_max = ${budgetMax},
          location_pref = ${locationPref}, property_type_pref = ${propertyTypePref}, timeline = ${timeline},
          updated_at = CURRENT_TIMESTAMP, last_active = CURRENT_TIMESTAMP
        WHERE id = ${existingJourney.id}
        RETURNING *
      `;
      journey = rows[0];
    } else {
      const rows = await sql`
        INSERT INTO journeys (
          user_id, email, goal, answers, stage, readiness_score,
          knowledge_score, activity_score,
          intent_score, behavior_score, timing_score, lead_quality_score, intent_label,
          max_affordable_price, affordability_status, income, expenses, budget_max,
          location_pref, property_type_pref, timeline
        )
        VALUES (
          ${userId || null}, ${email || null}, ${goal}, ${JSON.stringify(a)}, ${stage || "exploring"}, ${readinessScore},
          0, 0,
          ${intentScore}, ${behaviorScore}, ${timingScore}, ${lq}, ${intentLabel},
          ${affordability.maxAffordablePrice}, ${affordability.affordabilityStatus},
          ${income || 0}, ${expenses || 0}, ${budgetMax},
          ${locationPref}, ${propertyTypePref}, ${timeline}
        )
        RETURNING *
      `;
      journey = rows[0];
    }

    const j = enrichJourney(journey);
    return Response.json({ journey: j }, { status: 200 });
  } catch (error) {
    console.error("Error saving journey:", error);
    return Response.json({ error: "Failed to save journey" }, { status: 500 });
  }
}
