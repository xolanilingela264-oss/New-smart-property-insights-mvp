import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { userEmail, userName, answers, feedback } = body;

    if (!answers || typeof answers !== "object") {
      return Response.json(
        { error: "Survey answers are required" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO surveys (user_email, user_name, answers, feedback)
      VALUES (${userEmail || null}, ${userName || null}, ${JSON.stringify(answers)}, ${feedback || null})
      RETURNING *
    `;

    return Response.json({ success: true, survey: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Survey submit error:", error);
    return Response.json({ error: "Failed to submit survey" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const surveys = await sql`SELECT * FROM surveys ORDER BY created_at DESC`;
    return Response.json({ surveys });
  } catch (error) {
    return Response.json({ error: "Failed to fetch surveys" }, { status: 500 });
  }
}
