import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, planName, amount, fullName, email, phone } = body;

    // Validation
    if (!userId || !planName || !amount || !fullName || !email) {
      return Response.json(
        { error: "Missing required payment information" },
        { status: 400 },
      );
    }

    // Record payment
    const paymentResult = await sql`
      INSERT INTO payments (user_id, plan_name, amount, full_name, email, phone, status)
      VALUES (${userId}, ${planName}, ${amount}, ${fullName}, ${email}, ${phone || null}, 'completed')
      RETURNING id, plan_name, amount, status, created_at
    `;

    // Update user premium access
    await sql`
      UPDATE users
      SET premium_access = true,
          purchased_plans = array_append(COALESCE(purchased_plans, ARRAY[]::text[]), ${planName})
      WHERE id = ${userId}
    `;

    // Fetch updated user
    const updatedUser = await sql`
      SELECT id, full_name, email, phone, premium_access, purchased_plans
      FROM users
      WHERE id = ${userId}
    `;

    return Response.json({
      success: true,
      payment: paymentResult[0],
      user: updatedUser[0],
    });
  } catch (error) {
    console.error("Payment error:", error);
    return Response.json(
      { error: "Payment processing failed" },
      { status: 500 },
    );
  }
}
