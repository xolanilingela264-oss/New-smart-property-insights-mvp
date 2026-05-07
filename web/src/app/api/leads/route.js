import sql from "@/app/api/utils/sql";

// Create lead
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      listingId,
      agentId,
      fullName,
      phone,
      email,
      budget,
      preferredLocation,
      interestType,
      selectedProperty,
      message,
      source,
      contactMethod,
      userGoal,
      readinessScore,
      affordabilityContext,
    } = body;

    if (!fullName || !phone || !email) {
      return Response.json(
        { error: "Name, phone, and email are required" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO leads (
        listing_id, agent_id, full_name, phone, email,
        budget, preferred_location, interest_type,
        selected_property, message, source,
        status, contact_method, user_goal, readiness_score, affordability_context
      )
      VALUES (
        ${listingId || null}, ${agentId || null}, ${fullName},
        ${phone}, ${email}, ${budget || null},
        ${preferredLocation || null}, ${interestType || "General Inquiry"},
        ${selectedProperty || null}, ${message || null}, ${source || null},
        'New', ${contactMethod || "form"}, ${userGoal || null},
        ${readinessScore || null}, ${affordabilityContext || null}
      )
      RETURNING *
    `;

    return Response.json({ success: true, lead: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Create lead error:", error);
    return Response.json(
      { error: "Failed to submit inquiry" },
      { status: 500 },
    );
  }
}

// Get leads (for agents)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");

    let leads;
    if (agentId) {
      leads = await sql`
        SELECT * FROM leads
        WHERE agent_id = ${agentId}
        ORDER BY created_at DESC
      `;
    } else {
      leads = await sql`SELECT * FROM leads ORDER BY created_at DESC`;
    }

    return Response.json({ leads });
  } catch (error) {
    console.error("Get leads error:", error);
    return Response.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

// Update lead status
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { leadId, status } = body;
    const validStatuses = ["New", "Contacted", "In Progress", "Closed"];

    if (!leadId || !validStatuses.includes(status)) {
      return Response.json(
        { error: "Valid leadId and status required" },
        { status: 400 },
      );
    }

    const result = await sql`
      UPDATE leads
      SET status = ${status}
      WHERE id = ${leadId}
      RETURNING *
    `;

    if (result.length === 0)
      return Response.json({ error: "Lead not found" }, { status: 404 });
    return Response.json({ success: true, lead: result[0] });
  } catch (error) {
    console.error("Update lead status error:", error);
    return Response.json(
      { error: "Failed to update lead status" },
      { status: 500 },
    );
  }
}
