import sql from "@/app/api/utils/sql";
import { hash } from "argon2";

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, agencyName, phone, email, password, confirmPassword } =
      body;

    // Validation
    if (!fullName || !phone || !email || !password || !confirmPassword) {
      return Response.json(
        { error: "All required fields must be filled" },
        { status: 400 },
      );
    }

    if (password !== confirmPassword) {
      return Response.json(
        { error: "Passwords do not match" },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    // Check if agent already exists
    const existingAgent = await sql`
      SELECT id FROM agents WHERE email = ${email}
    `;

    if (existingAgent.length > 0) {
      return Response.json(
        { error: "An agent account with this email already exists" },
        { status: 400 },
      );
    }

    // Hash password
    const passwordHash = await hash(password);

    // Create agent
    const result = await sql`
      INSERT INTO agents (full_name, agency_name, phone, email, password_hash)
      VALUES (${fullName}, ${agencyName || null}, ${phone}, ${email}, ${passwordHash})
      RETURNING id, full_name, agency_name, phone, email, created_at
    `;

    return Response.json(
      {
        success: true,
        agent: result[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Agent signup error:", error);
    return Response.json(
      { error: "Failed to create agent account" },
      { status: 500 },
    );
  }
}
