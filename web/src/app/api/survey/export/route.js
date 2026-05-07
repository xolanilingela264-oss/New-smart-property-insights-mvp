import sql from "@/app/api/utils/sql";

// Generate survey report as CSV
export async function GET(request) {
  try {
    const surveys = await sql`SELECT * FROM surveys ORDER BY created_at DESC`;

    // Build question totals
    const questions = [
      { id: "found_platform_helpful", label: "Platform helpful?" },
      { id: "understood_content", label: "Content easy to understand?" },
      { id: "calculator_useful", label: "Calculator useful?" },
      { id: "found_right_property", label: "Found right property?" },
      { id: "would_recommend", label: "Would recommend?" },
      { id: "felt_guided", label: "Felt guided step-by-step?" },
    ];

    const totals = {};
    questions.forEach((q) => {
      totals[q.id] = { yes: 0, no: 0, partially: 0 };
    });

    surveys.forEach((s) => {
      let answers = s.answers;
      if (typeof answers === "string") {
        try {
          answers = JSON.parse(answers);
        } catch {
          answers = {};
        }
      }
      questions.forEach((q) => {
        const val = answers[q.id];
        if (val && totals[q.id][val] !== undefined) totals[q.id][val]++;
      });
    });

    // Build CSV header
    const headers = [
      "Date",
      "Name",
      "Email",
      ...questions.map((q) => q.label),
      "Feedback",
    ];

    // Summary rows (totals)
    const summaryRows = [
      [
        "=== SUMMARY ===",
        "",
        "",
        ...questions.map(
          (q) =>
            `Yes: ${totals[q.id].yes} | No: ${totals[q.id].no} | Partially: ${totals[q.id].partially}`,
        ),
        "",
      ],
    ];

    // Individual response rows
    const dataRows = surveys.map((s) => {
      let answers = s.answers;
      if (typeof answers === "string") {
        try {
          answers = JSON.parse(answers);
        } catch {
          answers = {};
        }
      }
      return [
        new Date(s.created_at).toLocaleString(),
        s.user_name || "Anonymous",
        s.user_email || "",
        ...questions.map((q) => answers[q.id] || ""),
        s.feedback || "",
      ];
    });

    const allRows = [
      headers,
      ...summaryRows,
      ["--- RESPONSES ---", "", "", ...questions.map(() => ""), ""],
      ...dataRows,
    ];
    const csvContent = allRows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    return new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="survey-report-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Survey export error:", error);
    return Response.json(
      { error: "Failed to export surveys" },
      { status: 500 },
    );
  }
}
