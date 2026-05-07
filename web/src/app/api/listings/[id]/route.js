import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const listings = await sql`SELECT * FROM listings WHERE id = ${id}`;
    if (listings.length === 0)
      return Response.json({ error: "Listing not found" }, { status: 404 });
    return Response.json({ listing: listings[0] });
  } catch (error) {
    console.error("Get listing error:", error);
    return Response.json({ error: "Failed to fetch listing" }, { status: 500 });
  }
}

// PATCH — increment view counter
export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const result = await sql`
      UPDATE listings
      SET views = COALESCE(views, 0) + 1
      WHERE id = ${id}
      RETURNING id, views
    `;
    if (result.length === 0)
      return Response.json({ error: "Listing not found" }, { status: 404 });
    return Response.json({ success: true, views: result[0].views });
  } catch (error) {
    console.error("Increment view error:", error);
    return Response.json({ error: "Failed to track view" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const {
      title,
      price,
      location,
      propertyType,
      bedrooms,
      bathrooms,
      parking,
      shortDescription,
      fullDescription,
      imageUrl,
      images,
      listingType,
      availabilityStatus,
      agentContact,
    } = body;

    const updates = [];
    const values = [];
    let p = 1;

    if (title !== undefined) {
      updates.push(`title = $${p++}`);
      values.push(title);
    }
    if (price !== undefined) {
      updates.push(`price = $${p++}`);
      values.push(price);
    }
    if (location !== undefined) {
      updates.push(`location = $${p++}`);
      values.push(location);
    }
    if (propertyType !== undefined) {
      updates.push(`property_type = $${p++}`);
      values.push(propertyType);
    }
    if (bedrooms !== undefined) {
      updates.push(`bedrooms = $${p++}`);
      values.push(bedrooms);
    }
    if (bathrooms !== undefined) {
      updates.push(`bathrooms = $${p++}`);
      values.push(bathrooms);
    }
    if (parking !== undefined) {
      updates.push(`parking = $${p++}`);
      values.push(parking);
    }
    if (shortDescription !== undefined) {
      updates.push(`short_description = $${p++}`);
      values.push(shortDescription);
    }
    if (fullDescription !== undefined) {
      updates.push(`full_description = $${p++}`);
      values.push(fullDescription);
    }
    if (agentContact !== undefined) {
      updates.push(`agent_contact = $${p++}`);
      values.push(agentContact);
    }
    if (listingType !== undefined) {
      updates.push(`listing_type = $${p++}`);
      values.push(listingType);
    }
    if (availabilityStatus !== undefined) {
      updates.push(`availability_status = $${p++}`);
      values.push(availabilityStatus);
    }

    // Handle images array — update both image_url and images JSONB
    if (images !== undefined) {
      const imagesArray = Array.isArray(images) ? images : [];
      const mainImgUrl =
        imagesArray.length > 0
          ? (imagesArray.find((img) => img.isMain) || imagesArray[0]).url
          : imageUrl || null;
      updates.push(`image_url = $${p++}`);
      values.push(mainImgUrl);
      updates.push(`images = $${p++}`);
      values.push(JSON.stringify(imagesArray));
    } else if (imageUrl !== undefined) {
      updates.push(`image_url = $${p++}`);
      values.push(imageUrl);
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    if (updates.length === 1)
      return Response.json({ error: "No fields to update" }, { status: 400 });

    values.push(id);
    const query = `UPDATE listings SET ${updates.join(", ")} WHERE id = $${p} RETURNING *`;
    const result = await sql(query, values);

    if (result.length === 0)
      return Response.json({ error: "Listing not found" }, { status: 404 });
    return Response.json({ success: true, listing: result[0] });
  } catch (error) {
    console.error("Update listing error:", error);
    return Response.json(
      { error: "Failed to update listing" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const result =
      await sql`DELETE FROM listings WHERE id = ${id} RETURNING id`;
    if (result.length === 0)
      return Response.json({ error: "Listing not found" }, { status: 404 });
    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete listing error:", error);
    return Response.json(
      { error: "Failed to delete listing" },
      { status: 500 },
    );
  }
}
