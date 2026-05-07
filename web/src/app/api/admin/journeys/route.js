/**
 * Admin-only journeys endpoint
 * Returns all journeys with full scoring data
 * Protected by admin email check on the client side
 */
import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const journeys = await sql`
      SELECT
        id, email, user_id, goal, stage, readiness_score, knowledge_score, activity_score,
        intent_score, behavior_score, timing_score, lead_quality_score, intent_label,
        max_affordable_price, affordability_status, income, expenses, budget_max,
        location_pref, property_type_pref, timeline,
        calculator_used, agent_contacted, smart_lead_created,
        modules_viewed, properties_viewed,
        last_active, created_at, updated_at
      FROM journeys
      ORDER BY lead_quality_score DESC, last_active DESC
      LIMIT 200
    `;
    return Response.json({ journeys });
  } catch (error) {
    console.error("Admin journeys error:", error);
    return Response.json(
      { error: "Failed to fetch journeys" },
      { status: 500 },
    );
  }
}
