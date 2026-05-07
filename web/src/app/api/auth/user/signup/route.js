import sql from "@/app/api/utils/sql";
import { hash } from "argon2";

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, email, phone, password, confirmPassword } = body;

    // Validation
    if (!fullName || !email || !password || !confirmPassword) {
      return Response.json(
        { error: "All fields are required" },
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

    // Check if user already exists
    const existingUser = await sql`
      SELECT id FROM users WHERE email = ${email}
    `;

    if (existingUser.length > 0) {
      return Response.json(
        { error: "An account with this email already exists" },
        { status: 400 },
      );
    }

    // Hash password
    const passwordHash = await hash(password);

    // Create user
    const result = await sql`
      INSERT INTO users (full_name, email, phone, password_hash)
      VALUES (${fullName}, ${email}, ${phone || null}, ${passwordHash})
      RETURNING id, full_name, email, phone, premium_access, created_at
    `;

    return Response.json(
      {
        success: true,
        user: result[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("User signup error:", error);
    return Response.json(
      { error: "Failed to create account" },
      { status: 500 },
    );
  }
}
