import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");

    // Fetch agents with listing count
    let agents;
    if (agentId) {
      agents = await sql`
        SELECT
          a.id,
          a.full_name,
          a.agency_name,
          a.phone,
          a.email,
          a.created_at,
          COUNT(l.id)::int AS listing_count
        FROM agents a
        LEFT JOIN listings l ON l.agent_id = a.id AND l.availability_status = 'active'
        WHERE a.id = ${agentId}
        GROUP BY a.id
      `;
    } else {
      agents = await sql`
        SELECT
          a.id,
          a.full_name,
          a.agency_name,
          a.phone,
          a.email,
          a.created_at,
          COUNT(l.id)::int AS listing_count
        FROM agents a
        LEFT JOIN listings l ON l.agent_id = a.id AND l.availability_status = 'active'
        GROUP BY a.id
        ORDER BY a.created_at DESC
      `;
    }

    return Response.json({ agents });
  } catch (error) {
    console.error("GET /api/agents error:", error);
    return Response.json({ error: "Failed to fetch agents" }, { status: 500 });
  }
}
