/**
 * SPI SMART LEAD ENGINE
 * Creates a high-quality structured lead only when trigger conditions are met.
 * Checks: LQ ≥ 70 AND PMS ≥ 80 AND affordable — OR secondary triggers.
 */
import sql from "@/app/api/utils/sql";
import {
  calcPropertyMatchScore,
  calcIntentScore,
  calcBehaviorScore,
  calcTimingScore,
  calcLeadQuality,
  getIntentLabel,
  shouldTriggerSmartLead,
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

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      email,
      userId,
      listingId,
      forceCreate = false,
      contactMethod = "smart-trigger",
    } = body;

    if (!email && !userId)
      return Response.json(
        { error: "Email or userId required" },
        { status: 400 },
      );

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

    if (!journeyRow)
      return Response.json(
        { created: false, reason: "No journey" },
        { status: 200 },
      );

    const journey = {
      ...journeyRow,
      answers: parseJsonField(journeyRow.answers, {}),
      actions_taken: parseJsonField(journeyRow.actions_taken, []),
      modules_viewed: Array.isArray(journeyRow.modules_viewed)
        ? journeyRow.modules_viewed
        : [],
      properties_viewed: Array.isArray(journeyRow.properties_viewed)
        ? journeyRow.properties_viewed
        : [],
    };

    // Avoid duplicate smart leads for same journey
    if (journey.smart_lead_created && !forceCreate) {
      return Response.json({
        created: false,
        reason: "Smart lead already exists for this journey",
      });
    }

    // Fetch listing if provided
    let listing = null;
    let pms = 0;
    if (listingId) {
      const rows =
        await sql`SELECT * FROM listings WHERE id = ${listingId} LIMIT 1`;
      listing = rows[0] || null;
      if (listing) pms = calcPropertyMatchScore(listing, journey);
    }

    // Compute current scores
    const intentScore = journey.intent_score || calcIntentScore(journey);
    const behaviorScore = journey.behavior_score || calcBehaviorScore(journey);
    const timingScore = journey.timing_score || calcTimingScore(journey);
    const lq =
      journey.lead_quality_score ||
      calcLeadQuality(intentScore, behaviorScore, timingScore);
    const intentLabel = getIntentLabel(lq);

    const maxPrice = parseFloat(journey.max_affordable_price) || 0;
    const price = listing ? parseFloat(listing.price) || 0 : 0;
    const isAffordable = maxPrice === 0 || price <= maxPrice || price === 0;

    // Check trigger
    const triggerResult = forceCreate
      ? { trigger: true, reason: "Force created by user action" }
      : shouldTriggerSmartLead(lq, pms, isAffordable, journey);

    if (!triggerResult.trigger) {
      return Response.json({
        created: false,
        reason: triggerResult.reason || "Trigger conditions not met",
        lq,
        pms,
        intentLabel,
        nextThreshold:
          lq < 70
            ? `Need LQ ≥ 70 (current: ${lq})`
            : pms < 80
              ? `Need PMS ≥ 80 (current: ${pms})`
              : "Need affordability confirmation",
      });
    }

    // Fetch user details
    let user = null;
    if (journey.email || email) {
      const users =
        await sql`SELECT * FROM users WHERE email = ${journey.email || email} LIMIT 1`;
      user = users[0] || null;
    }

    if (!user)
      return Response.json({
        created: false,
        reason: "User not found — cannot create lead without contact info",
      });

    // Route to best matching agent
    let targetAgentId = listing?.agent_id || null;
    if (!targetAgentId && journey.location_pref) {
      // Find agent with listings in matching area
      const agents = await sql`
        SELECT DISTINCT l.agent_id FROM listings l
        WHERE l.availability_status = 'active'
        AND LOWER(l.location) LIKE ${"%" + (journey.location_pref || "").toLowerCase() + "%"}
        LIMIT 1
      `;
      targetAgentId = agents[0]?.agent_id || null;
    }

    const answers = journey.answers || {};
    const budgetMax =
      parseFloat(journey.budget_max) || parseFloat(answers.budget) || 0;
    const budgetMin =
      parseFloat(journey.budget_min) || Math.round(budgetMax * 0.7);
    const budgetStr =
      budgetMax > 0
        ? `R${(budgetMin / 1000).toFixed(0)}k–R${(budgetMax / 1000).toFixed(0)}k`
        : answers.budget
          ? `R${Number(answers.budget).toLocaleString()}`
          : "Not specified";

    const behaviorSummary = {
      propertiesViewed: (journey.properties_viewed || []).length,
      modulesCompleted: (journey.modules_viewed || []).length,
      calculatorUsed: journey.calculator_used || false,
      agentContacted: journey.agent_contacted || false,
      totalActions: (journey.actions_taken || []).length,
    };

    const affordabilityContext =
      maxPrice > 0
        ? `${isAffordable ? "Can afford" : "Cannot afford"} — Max: R${maxPrice.toLocaleString()}${listing ? ` — Property: R${price.toLocaleString()}` : ""}`
        : "Affordability not yet calculated";

    // Create the structured smart lead
    const leadResult = await sql`
      INSERT INTO leads (
        listing_id, agent_id, full_name, phone, email,
        budget, preferred_location, interest_type,
        selected_property, source, status, contact_method,
        user_goal, readiness_score, affordability_context,
        lead_quality_score, property_match_score, intent_label,
        intent_score, behavior_score, timing_score,
        behavior_summary, trigger_reason, is_smart_lead
      ) VALUES (
        ${listing?.id || null},
        ${targetAgentId || null},
        ${user.full_name},
        ${user.phone || "Not provided"},
        ${user.email},
        ${budgetStr},
        ${journey.location_pref || answers.preferredArea || answers.destination || null},
        ${journey.goal || "General Interest"},
        ${listing?.title || null},
        'smart-lead-engine',
        'New',
        ${contactMethod},
        ${journey.goal || null},
        ${journey.readiness_score || 0},
        ${affordabilityContext},
        ${lq},
        ${pms},
        ${intentLabel},
        ${intentScore},
        ${behaviorScore},
        ${timingScore},
        ${JSON.stringify(behaviorSummary)},
        ${triggerResult.reason},
        true
      )
      RETURNING *
    `;

    // Mark journey as having a smart lead
    await sql`UPDATE journeys SET smart_lead_created = true WHERE id = ${journey.id}`;

    return Response.json(
      {
        created: true,
        lead: leadResult[0],
        lq,
        pms,
        intentLabel,
        triggerReason: triggerResult.reason,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Smart lead error:", error);
    return Response.json(
      { error: "Smart lead creation failed" },
      { status: 500 },
    );
  }
}
