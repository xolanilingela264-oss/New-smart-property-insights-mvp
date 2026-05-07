import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");
    const location = searchParams.get("location");
    const propertyType = searchParams.get("propertyType");
    const listingType = searchParams.get("listingType");
    const status = searchParams.get("status") || "active";

    let query = "SELECT * FROM listings WHERE 1=1";
    const params = [];
    let paramCount = 1;

    if (agentId) {
      query += ` AND agent_id = $${paramCount}`;
      params.push(agentId);
      paramCount++;
    }
    if (location) {
      query += ` AND LOWER(location) LIKE LOWER($${paramCount})`;
      params.push(`%${location}%`);
      paramCount++;
    }
    if (propertyType) {
      query += ` AND property_type = $${paramCount}`;
      params.push(propertyType);
      paramCount++;
    }
    if (listingType) {
      query += ` AND listing_type = $${paramCount}`;
      params.push(listingType);
      paramCount++;
    }
    if (status) {
      query += ` AND availability_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += " ORDER BY created_at DESC";
    const listings = await sql(query, params);
    return Response.json({ listings });
  } catch (error) {
    console.error("Get listings error:", error);
    return Response.json(
      { error: "Failed to fetch listings" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      agentId,
      title,
      price,
      location,
      propertyType,
      bedrooms,
      bathrooms,
      parking,
      shortDescription,
      fullDescription,
      images,
      listingType,
      availabilityStatus,
      agentContact,
    } = body;

    if (!title || !price || !location || !propertyType || !listingType) {
      return Response.json(
        { error: "Missing required listing information" },
        { status: 400 },
      );
    }

    // Determine main image URL from images array
    const imagesArray = Array.isArray(images) ? images : [];
    const mainImageUrl =
      imagesArray.length > 0
        ? (imagesArray.find((img) => img.isMain) || imagesArray[0]).url
        : null;

    const result = await sql`
      INSERT INTO listings (
        agent_id, title, price, location, property_type,
        bedrooms, bathrooms, parking, short_description, full_description,
        image_url, images, listing_type, availability_status, agent_contact
      ) VALUES (
        ${agentId || null}, ${title}, ${price}, ${location}, ${propertyType},
        ${bedrooms || null}, ${bathrooms || null}, ${parking || 0},
        ${shortDescription || null}, ${fullDescription || null},
        ${mainImageUrl}, ${JSON.stringify(imagesArray)},
        ${listingType}, ${availabilityStatus || "active"}, ${agentContact || null}
      )
      RETURNING *
    `;

    return Response.json(
      { success: true, listing: result[0] },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create listing error:", error);
    return Response.json(
      { error: "Failed to create listing" },
      { status: 500 },
    );
  }
}
