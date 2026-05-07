/**
 * SPI JOURNEY ENGINE — Central real-time intelligence API
 * POST: process an action, update all scores, return enriched journey
 * GET:  return enriched journey with full scoring data
 */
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

async function getJourney(email, userId) {
  if (userId) {
    const rows =
      await sql`SELECT * FROM journeys WHERE user_id = ${userId} ORDER BY updated_at DESC LIMIT 1`;
    return rows[0] || null;
  }
  if (email) {
    const rows =
      await sql`SELECT * FROM journeys WHERE email = ${email} ORDER BY updated_at DESC LIMIT 1`;
    return rows[0] || null;
  }
  return null;
}

function parseJsonField(field, fallback) {
  if (!field) return fallback;
  if (typeof field === "object") return field;
  try {
    return JSON.parse(field);
  } catch {
    return fallback;
  }
}

function rebuildJourneyObject(row) {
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

async function computeAndPersistScores(journey) {
  const j = rebuildJourneyObject(journey);

  // Re-derive income/expenses from answers if not stored
  const answers = j.answers || {};
  const income = parseFloat(j.income) || parseFloat(answers.monthlyIncome) || 0;
  const expenses =
    parseFloat(j.expenses) || parseFloat(answers.monthlyExpenses) || 0;
  const deposit = parseFloat(answers.deposit?.replace(/\D/g, "")) || 0;

  // Affordability
  const affordability =
    income > 0
      ? calcAffordability(income, expenses, deposit)
      : {
          maxAffordablePrice: 0,
          affordabilityStatus: "unknown",
          maxRepayment: 0,
        };

  // Scoring
  const intentScore = calcIntentScore(j);
  const behaviorScore = calcBehaviorScore(j);
  const timingScore = calcTimingScore(j);
  const lq = calcLeadQuality(intentScore, behaviorScore, timingScore);
  const intentLabel = getIntentLabel(lq);

  // Readiness (existing logic)
  const readinessScore = Math.max(
    j.readiness_score || 0,
    calcReadinessScore(j.goal, answers),
  );

  // Stage
  let stage = j.stage;
  if (stage !== "active") {
    if (lq >= 70 || readinessScore >= 80) stage = "ready-to-act";
    else if (lq >= 50 || readinessScore >= 55) stage = "preparing";
    else if (lq >= 30 || readinessScore >= 25) stage = "planning";
    else stage = "exploring";
  }

  // Write all scores back
  const updated = await sql`
    UPDATE journeys SET
      intent_score       = ${intentScore},
      behavior_score     = ${behaviorScore},
      timing_score       = ${timingScore},
      lead_quality_score = ${lq},
      intent_label       = ${intentLabel},
      max_affordable_price = ${affordability.maxAffordablePrice},
      affordability_status = ${affordability.affordabilityStatus},
      readiness_score    = ${readinessScore},
      income             = ${income},
      expenses           = ${expenses},
      stage              = ${stage},
      last_active        = CURRENT_TIMESTAMP,
      updated_at         = CURRENT_TIMESTAMP
    WHERE id = ${j.id}
    RETURNING *
  `;

  const updatedJ = updated[0] ? rebuildJourneyObject(updated[0]) : j;
  const guidance = generateGuidance(updatedJ);

  return {
    journey: updatedJ,
    scores: { intentScore, behaviorScore, timingScore, lq, intentLabel },
    affordability,
    guidance,
  };
}

// ─── GET ─────────────────────────────────────────────────────────────────────
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const userId = searchParams.get("userId");

    const journey = await getJourney(email, userId);
    if (!journey)
      return Response.json({ journey: null, guidance: null }, { status: 200 });

    const result = await computeAndPersistScores(journey);
    return Response.json(result, { status: 200 });
  } catch (error) {
    console.error("Engine GET error:", error);
    return Response.json({ error: "Engine failed" }, { status: 500 });
  }
}

// ─── POST — process an action ─────────────────────────────────────────────────
export async function POST(request) {
  try {
    const body = await request.json();
    const { email, userId, action, metadata } = body;

    if (!email && !userId)
      return Response.json(
        { error: "Email or userId required" },
        { status: 400 },
      );

    const journey = await getJourney(email, userId);
    if (!journey)
      return Response.json({ error: "Journey not found" }, { status: 404 });

    const j = rebuildJourneyObject(journey);
    const actions = [...(j.actions_taken || [])];
    const now = new Date().toISOString();

    // Apply the action
    const specificUpdates = {};
    switch (action) {
      case "calculator_used": {
        specificUpdates.calculator_used = true;
        actions.push({ type: "calculator_used", ts: now, meta: metadata });
        // Store affordability data from calculator result
        if (metadata?.income)
          specificUpdates.income = parseFloat(metadata.income);
        if (metadata?.expenses)
          specificUpdates.expenses = parseFloat(metadata.expenses);
        if (metadata?.budgetMax)
          specificUpdates.budget_max = parseFloat(metadata.budgetMax);
        if (metadata?.budgetMin)
          specificUpdates.budget_min = parseFloat(metadata.budgetMin);
        break;
      }
      case "module_viewed": {
        const moduleId = metadata?.moduleId;
        if (moduleId) {
          const prev = Array.isArray(j.modules_viewed) ? j.modules_viewed : [];
          if (!prev.includes(moduleId)) {
            specificUpdates.modules_viewed = [...prev, moduleId];
            specificUpdates.knowledge_score = Math.min(
              (j.knowledge_score || 0) + 5,
              100,
            );
          }
        }
        actions.push({ type: "module_viewed", ts: now, meta: metadata });
        break;
      }
      case "property_viewed": {
        const propertyId = metadata?.propertyId;
        if (propertyId) {
          const prev = Array.isArray(j.properties_viewed)
            ? j.properties_viewed
            : [];
          if (!prev.includes(String(propertyId))) {
            specificUpdates.properties_viewed = [...prev, String(propertyId)];
          }
        }
        actions.push({ type: "property_viewed", ts: now, meta: metadata });
        break;
      }
      case "top_pick_click": {
        actions.push({ type: "top_pick_click", ts: now, meta: metadata });
        break;
      }
      case "agent_contacted": {
        specificUpdates.agent_contacted = true;
        specificUpdates.stage = "active";
        actions.push({ type: "agent_contacted", ts: now, meta: metadata });
        break;
      }
      case "session_start": {
        actions.push({ type: "session", ts: now, meta: metadata });
        break;
      }
      case "timeline_updated": {
        if (metadata?.timeline) specificUpdates.timeline = metadata.timeline;
        actions.push({ type: "timeline_updated", ts: now, meta: metadata });
        break;
      }
      case "preferences_updated": {
        if (metadata?.locationPref)
          specificUpdates.location_pref = metadata.locationPref;
        if (metadata?.propertyTypePref)
          specificUpdates.property_type_pref = metadata.propertyTypePref;
        if (metadata?.budgetMax)
          specificUpdates.budget_max = parseFloat(metadata.budgetMax);
        actions.push({ type: "preferences_updated", ts: now, meta: metadata });
        break;
      }
      default:
        // Unknown actions are logged but don't fail
        actions.push({ type: action, ts: now, meta: metadata });
    }

    // Persist the action log
    const actionUpdates = [];
    const actionValues = [];
    let p = 1;

    actionUpdates.push(`actions_taken = $${p++}`);
    actionValues.push(JSON.stringify(actions.slice(-50))); // keep last 50

    if (specificUpdates.calculator_used !== undefined) {
      actionUpdates.push(`calculator_used = $${p++}`);
      actionValues.push(specificUpdates.calculator_used);
    }
    if (specificUpdates.agent_contacted !== undefined) {
      actionUpdates.push(`agent_contacted = $${p++}`);
      actionValues.push(specificUpdates.agent_contacted);
    }
    if (specificUpdates.modules_viewed !== undefined) {
      actionUpdates.push(`modules_viewed = $${p++}`);
      actionValues.push(specificUpdates.modules_viewed);
      actionUpdates.push(`knowledge_score = $${p++}`);
      actionValues.push(specificUpdates.knowledge_score);
    }
    if (specificUpdates.properties_viewed !== undefined) {
      actionUpdates.push(`properties_viewed = $${p++}`);
      actionValues.push(specificUpdates.properties_viewed);
    }
    if (specificUpdates.stage !== undefined) {
      actionUpdates.push(`stage = $${p++}`);
      actionValues.push(specificUpdates.stage);
    }
    if (specificUpdates.income !== undefined) {
      actionUpdates.push(`income = $${p++}`);
      actionValues.push(specificUpdates.income);
    }
    if (specificUpdates.expenses !== undefined) {
      actionUpdates.push(`expenses = $${p++}`);
      actionValues.push(specificUpdates.expenses);
    }
    if (specificUpdates.budget_max !== undefined) {
      actionUpdates.push(`budget_max = $${p++}`);
      actionValues.push(specificUpdates.budget_max);
    }
    if (specificUpdates.budget_min !== undefined) {
      actionUpdates.push(`budget_min = $${p++}`);
      actionValues.push(specificUpdates.budget_min);
    }
    if (specificUpdates.timeline !== undefined) {
      actionUpdates.push(`timeline = $${p++}`);
      actionValues.push(specificUpdates.timeline);
    }
    if (specificUpdates.location_pref !== undefined) {
      actionUpdates.push(`location_pref = $${p++}`);
      actionValues.push(specificUpdates.location_pref);
    }
    if (specificUpdates.property_type_pref !== undefined) {
      actionUpdates.push(`property_type_pref = $${p++}`);
      actionValues.push(specificUpdates.property_type_pref);
    }

    actionUpdates.push(`last_active = CURRENT_TIMESTAMP`);
    actionUpdates.push(`updated_at = CURRENT_TIMESTAMP`);

    actionValues.push(journey.id);
    await sql(
      `UPDATE journeys SET ${actionUpdates.join(", ")} WHERE id = $${p}`,
      actionValues,
    );

    // Re-read and compute all scores
    const freshJourney = await getJourney(email, userId);
    const result = await computeAndPersistScores(freshJourney);
    return Response.json(result, { status: 200 });
  } catch (error) {
    console.error("Engine POST error:", error);
    return Response.json({ error: "Engine failed" }, { status: 500 });
  }
}
