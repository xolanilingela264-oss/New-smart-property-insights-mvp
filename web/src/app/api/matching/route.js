/**
 * SPI MATCHING ENGINE
 * Scores all properties against user journey in one call.
 * Returns listings sorted by PMS (Property Match Score).
 */
import sql from "@/app/api/utils/sql";
import { calcPropertyMatchScore, getPmsLabel } from "@/app/api/utils/scoring";

function parseJsonField(field, fallback) {
  if (!field) return fallback;
  if (typeof field === "object") return field;
  try {
    return JSON.parse(field);
  } catch {
    return fallback;
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const userId = searchParams.get("userId");
    const limit = parseInt(searchParams.get("limit") || "20");

    if (!email && !userId) {
      return Response.json(
        { error: "Email or userId required" },
        { status: 400 },
      );
    }

    // Fetch user journey
    let journey;
    if (userId) {
      const rows =
        await sql`SELECT * FROM journeys WHERE user_id = ${userId} ORDER BY updated_at DESC LIMIT 1`;
      journey = rows[0];
    } else {
      const rows =
        await sql`SELECT * FROM journeys WHERE email = ${email} ORDER BY updated_at DESC LIMIT 1`;
      journey = rows[0];
    }

    if (!journey) {
      return Response.json({ error: "Journey not found" }, { status: 404 });
    }

    journey = {
      ...journey,
      answers: parseJsonField(journey.answers, {}),
    };

    // Fetch active listings
    const listings = await sql`
      SELECT * FROM listings
      WHERE availability_status = 'active'
      ORDER BY created_at DESC
      LIMIT 100
    `;

    // Score each listing
    const scored = listings.map((listing) => {
      const pms = calcPropertyMatchScore(listing, journey);
      const pmsLabel = getPmsLabel(pms);
      const maxPrice = parseFloat(journey.max_affordable_price) || 0;
      const price = parseFloat(listing.price) || 0;
      const isAffordable = maxPrice === 0 || price <= maxPrice;
      return {
        ...listing,
        pms,
        pmsLabel,
        isAffordable,
        images: parseJsonField(listing.images, []),
      };
    });

    // Sort by PMS descending
    scored.sort((a, b) => b.pms - a.pms);

    return Response.json({
      listings: scored.slice(0, limit),
      journey: {
        goal: journey.goal,
        max_affordable_price: journey.max_affordable_price,
        location_pref:
          journey.location_pref || (journey.answers || {}).preferredArea,
        lead_quality_score: journey.lead_quality_score,
        intent_label: journey.intent_label,
      },
    });
  } catch (error) {
    console.error("Matching engine error:", error);
    return Response.json({ error: "Matching failed" }, { status: 500 });
  }
}

// POST — score a single listing for a user
export async function POST(request) {
  try {
    const body = await request.json();
    const { email, userId, listingId } = body;

    if (!email && !userId) {
      return Response.json(
        { error: "Email or userId required" },
        { status: 400 },
      );
    }
    if (!listingId) {
      return Response.json({ error: "listingId required" }, { status: 400 });
    }

    // Fetch journey
    let journey;
    if (userId) {
      const rows =
        await sql`SELECT * FROM journeys WHERE user_id = ${userId} ORDER BY updated_at DESC LIMIT 1`;
      journey = rows[0];
    } else {
      const rows =
        await sql`SELECT * FROM journeys WHERE email = ${email} ORDER BY updated_at DESC LIMIT 1`;
      journey = rows[0];
    }

    if (!journey)
      return Response.json({ pms: 0, pmsLabel: null, isAffordable: null });

    // Fetch listing
    const listings =
      await sql`SELECT * FROM listings WHERE id = ${listingId} LIMIT 1`;
    if (!listings[0])
      return Response.json({ pms: 0, pmsLabel: null, isAffordable: null });

    journey = { ...journey, answers: parseJsonField(journey.answers, {}) };
    const listing = listings[0];
    const pms = calcPropertyMatchScore(listing, journey);
    const pmsLabel = getPmsLabel(pms);
    const maxPrice = parseFloat(journey.max_affordable_price) || 0;
    const price = parseFloat(listing.price) || 0;
    const isAffordable = maxPrice === 0 || price <= maxPrice;

    return Response.json({
      pms,
      pmsLabel,
      isAffordable,
      maxAffordablePrice: maxPrice,
    });
  } catch (error) {
    console.error("Matching POST error:", error);
    return Response.json({ error: "Match scoring failed" }, { status: 500 });
  }
}
