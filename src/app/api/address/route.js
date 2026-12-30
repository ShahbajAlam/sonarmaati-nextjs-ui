import { and, eq } from "drizzle-orm";
import { db } from "@/database/index";
import { address } from "@/database/schema";
import { getUserId } from "@/utils/getUserId";

export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) {
      return Response.json(
        { success: false, message: "Please log in" },
        { status: 401 },
      );
    }

    const rows = await db
      .select()
      .from(address)
      .where(eq(address.userId, userId))
      .orderBy(address.createdAt);

    return Response.json({ success: true, data: rows }, { status: 200 });
  } catch (error) {
    return Response.json(
      { success: false, message: "Error fetching addresses" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return Response.json(
        { success: false, message: "Please log in" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const id = body.id;

    const values = {
      address1: String(body.address1 ?? "").trim(),
      address2: String(body.address2 ?? "").trim(),
      city: String(body.city ?? "").trim(),
      district: String(body.district ?? "").trim(),
      state: String(body.state ?? "").trim(),
      pin: String(body.pin ?? "").trim(),
      contactNumber: String(body.contactNumber ?? "").trim(),
    };

    if (
      !values.address1 ||
      !values.city ||
      !values.district ||
      !values.state ||
      !/^[1-9][0-9]{5}$/.test(values.pin) ||
      !/^[6-9][0-9]{9}$/.test(values.contactNumber)
    ) {
      return Response.json(
        { success: false, message: "Invalid address" },
        { status: 400 },
      );
    }

    const rows = id
      ? await db
          .update(address)
          .set(values)
          .where(and(eq(address.id, id), eq(address.userId, userId)))
          .returning()
      : await db
          .insert(address)
          .values({ ...values, userId })
          .returning();

    if (!rows.length) {
      return Response.json(
        { success: false, message: "Address not found" },
        { status: 404 },
      );
    }

    return Response.json(
      { success: true, data: rows[0] },
      { status: id ? 200 : 201 },
    );
  } catch (error) {
    return Response.json(
      { success: false, message: "Error adding address" },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return Response.json(
        { success: false, message: "Please log in" },
        { status: 401 },
      );
    }

    const { id } = await request.json();
    if (!id) {
      return Response.json(
        { success: false, message: "Missing id" },
        { status: 400 },
      );
    }

    await db
      .delete(address)
      .where(and(eq(address.id, id), eq(address.userId, userId)));

    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    return Response.json(
      { success: false, message: "Error deleting address" },
      { status: 500 },
    );
  }
}
