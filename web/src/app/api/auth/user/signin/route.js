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

    // Find user
    const users = await sql`
      SELECT id, full_name, email, phone, password_hash, premium_access, purchased_plans
      FROM users
      WHERE email = ${email}
    `;

    if (users.length === 0) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const user = users[0];

    // Verify password
    const isValid = await verify(user.password_hash, password);

    if (!isValid) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    // Return user data (password_hash excluded)
    const { password_hash, ...userData } = user;

    return Response.json({
      success: true,
      user: userData,
    });
  } catch (error) {
    console.error("User signin error:", error);
    return Response.json({ error: "Failed to sign in" }, { status: 500 });
  }
}
