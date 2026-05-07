/**
 * Journey Track + Scoring — combined action tracking + real-time score update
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

function parseJsonField(field, fallback) {
  if (!field) return fallback;
  if (typeof field === "object") return field;
  try {
    return JSON.parse(field);
  } catch {
    return fallback;
  }
}

function rebuildJourney(row) {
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

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, userId, action, metadata } = body;

    if (!email && !userId) {
      return Response.json(
        { error: "Email or userId required" },
        { status: 400 },
      );
    }

    // Fetch journey
    let journeyRow;
    if (userId) {
      const rows =
        await sql`SELECT * FROM journeys WHERE user_id = ${userId} ORDER BY updated_at DESC LIMIT 1`;
      journeyRow = rows[0];
    } else {
      const rows =
        await sql`SELECT * FROM journeys WHERE email = ${email} ORDER BY updated_at DESC LIMIT 1`;
      journeyRow = rows[0];
    }

    if (!journeyRow) {
      return Response.json({ error: "Journey not found" }, { status: 404 });
    }

    const j = rebuildJourney(journeyRow);
    const actions = [...(j.actions_taken || [])];
    const now = new Date().toISOString();

    // --- Apply action-specific updates ---
    const updates = {};

    switch (action) {
      case "calculator_used":
        updates.calculator_used = true;
        actions.push({ type: "calculator_used", ts: now, meta: metadata });
        if (metadata?.income) updates.income = parseFloat(metadata.income);
        if (metadata?.expenses)
          updates.expenses = parseFloat(metadata.expenses);
        if (metadata?.budgetMax)
          updates.budget_max = parseFloat(metadata.budgetMax);
        if (metadata?.maxAffordablePrice)
          updates.max_affordable_price = parseFloat(
            metadata.maxAffordablePrice,
          );
        if (metadata?.affordabilityStatus)
          updates.affordability_status = metadata.affordabilityStatus;
        break;

      case "module_viewed": {
        const moduleId = metadata?.moduleId;
        if (moduleId && !j.modules_viewed.includes(moduleId)) {
          updates.modules_viewed = [...j.modules_viewed, moduleId];
          updates.knowledge_score = Math.min((j.knowledge_score || 0) + 5, 100);
        }
        actions.push({ type: "module_viewed", ts: now, meta: metadata });
        break;
      }

      case "property_viewed": {
        const propId = String(metadata?.propertyId || "");
        if (propId && !j.properties_viewed.includes(propId)) {
          updates.properties_viewed = [...j.properties_viewed, propId];
        }
        actions.push({ type: "property_viewed", ts: now, meta: metadata });
        break;
      }

      case "agent_contacted":
        updates.agent_contacted = true;
        updates.stage = "active";
        actions.push({ type: "agent_contacted", ts: now, meta: metadata });
        break;

      case "top_pick_click":
        actions.push({ type: "top_pick_click", ts: now, meta: metadata });
        break;

      case "session_start":
        actions.push({ type: "session", ts: now, meta: metadata });
        break;

      default:
        actions.push({ type: action, ts: now, meta: metadata });
    }

    // Merge updates into j for scoring
    const merged = { ...j, ...updates, actions_taken: actions };

    // --- Compute all scores ---
    const answers = merged.answers || {};
    const income =
      parseFloat(merged.income || 0) || parseFloat(answers.monthlyIncome || 0);
    const expenses =
      parseFloat(merged.expenses || 0) ||
      parseFloat(answers.monthlyExpenses || 0);
    const deposit = parseFloat((answers.deposit || "").replace(/\D/g, "")) || 0;

    const affordability =
      income > 0
        ? calcAffordability(income, expenses, deposit)
        : {
            maxAffordablePrice: parseFloat(merged.max_affordable_price || 0),
            affordabilityStatus: merged.affordability_status || "unknown",
            maxRepayment: 0,
          };

    const intentScore = calcIntentScore(merged);
    const behaviorScore = calcBehaviorScore(merged);
    const timingScore = calcTimingScore(merged);
    const lq = calcLeadQuality(intentScore, behaviorScore, timingScore);
    const intentLabel = getIntentLabel(lq);
    const readinessScore = Math.max(
      merged.readiness_score || 0,
      calcReadinessScore(merged.goal, answers),
    );

    let stage = merged.stage;
    if (stage !== "active") {
      if (lq >= 70 || readinessScore >= 80) stage = "ready-to-act";
      else if (lq >= 50 || readinessScore >= 55) stage = "preparing";
      else if (lq >= 30 || readinessScore >= 25) stage = "planning";
      else stage = "exploring";
    }

    // --- Build update query ---
    const qUpdates = [];
    const qValues = [];
    let p = 1;

    qUpdates.push(`actions_taken = $${p++}`);
    qValues.push(JSON.stringify(actions.slice(-50)));

    if (updates.calculator_used !== undefined) {
      qUpdates.push(`calculator_used = $${p++}`);
      qValues.push(updates.calculator_used);
    }
    if (updates.agent_contacted !== undefined) {
      qUpdates.push(`agent_contacted = $${p++}`);
      qValues.push(updates.agent_contacted);
    }
    if (updates.modules_viewed !== undefined) {
      qUpdates.push(`modules_viewed = $${p++}`);
      qValues.push(updates.modules_viewed);
      qUpdates.push(`knowledge_score = $${p++}`);
      qValues.push(updates.knowledge_score);
    }
    if (updates.properties_viewed !== undefined) {
      qUpdates.push(`properties_viewed = $${p++}`);
      qValues.push(updates.properties_viewed);
    }
    if (updates.income !== undefined) {
      qUpdates.push(`income = $${p++}`);
      qValues.push(updates.income);
    }
    if (updates.expenses !== undefined) {
      qUpdates.push(`expenses = $${p++}`);
      qValues.push(updates.expenses);
    }
    if (updates.budget_max !== undefined) {
      qUpdates.push(`budget_max = $${p++}`);
      qValues.push(updates.budget_max);
    }

    // Always update scores
    qUpdates.push(`intent_score = $${p++}`);
    qValues.push(intentScore);
    qUpdates.push(`behavior_score = $${p++}`);
    qValues.push(behaviorScore);
    qUpdates.push(`timing_score = $${p++}`);
    qValues.push(timingScore);
    qUpdates.push(`lead_quality_score = $${p++}`);
    qValues.push(lq);
    qUpdates.push(`intent_label = $${p++}`);
    qValues.push(intentLabel);
    qUpdates.push(`max_affordable_price = $${p++}`);
    qValues.push(affordability.maxAffordablePrice);
    qUpdates.push(`affordability_status = $${p++}`);
    qValues.push(affordability.affordabilityStatus);
    qUpdates.push(`readiness_score = $${p++}`);
    qValues.push(readinessScore);
    qUpdates.push(`stage = $${p++}`);
    qValues.push(stage);
    qUpdates.push(`last_active = CURRENT_TIMESTAMP`);
    qUpdates.push(`updated_at = CURRENT_TIMESTAMP`);

    qValues.push(j.id);
    const updatedRows = await sql(
      `UPDATE journeys SET ${qUpdates.join(", ")} WHERE id = $${p} RETURNING *`,
      qValues,
    );
    const updatedJ = rebuildJourney(updatedRows[0]);
    const guidance = generateGuidance(updatedJ);

    return Response.json(
      {
        journey: updatedJ,
        scores: { intentScore, behaviorScore, timingScore, lq, intentLabel },
        affordability,
        guidance,
        message: "Journey updated",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Track error:", error);
    return Response.json({ error: "Failed to track action" }, { status: 500 });
  }
}
