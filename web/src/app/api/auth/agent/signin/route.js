import sql from "@/app/api/utils/sql";
import { verify } from "argon2";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    // Find agent
    const agents = await sql`
      SELECT id, full_name, agency_name, phone, email, password_hash
      FROM agents
      WHERE email = ${email}
    `;

    if (agents.length === 0) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const agent = agents[0];

    // Verify password
    const isValid = await verify(agent.password_hash, password);

    if (!isValid) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    // Return agent data (password_hash excluded)
    const { password_hash, ...agentData } = agent;

    return Response.json({
      success: true,
      agent: agentData,
    });
  } catch (error) {
    console.error("Agent signin error:", error);
    return Response.json({ error: "Failed to sign in" }, { status: 500 });
  }
}
