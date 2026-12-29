import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db } from "@/database/index";
import { orders, ratings } from "@/database/schema";
import { getRatingSummary } from "@/utils/getRatingSummary";
import { getUserId } from "@/utils/getUserId";
import { client } from "@/sanity/client";

const errorResponse = (message, status) =>
  Response.json({ success: false, error: message }, { status });

export async function GET(request) {
  const productId = new URL(request.url).searchParams.get("productId");
  if (!productId) return errorResponse("productId is required", 400);

  try {
    const { average, count } = await getRatingSummary(productId);
    return Response.json({ success: true, average, count }, { status: 200 });
  } catch (error) {
    console.log(error);
    return errorResponse("Could not load ratings", 500);
  }
}

export async function POST(request) {
  try {
    const userId = await getUserId();
    if (!userId) return errorResponse("Please sign in to rate", 401);

    const { productId, rating } = await request.json();

    if (typeof productId !== "string" || !productId) {
      return errorResponse("productId is required", 400);
    }

    if (!Number.isFinite(rating) || Number(rating) < 1 || Number(rating) > 5) {
      return errorResponse("Rating must be a number from 1 to 5", 400);
    }

    const [order] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.userId, userId),
          eq(orders.productId, productId),
          eq(orders.status, "paid"),
        ),
      )
      .limit(1);

    if (!order) return errorResponse("Only buyers can rate this product", 403);

    const exists = await client.fetch(
      `defined(*[_type == "product" && _id == $productId][0]._id)`,
      { productId },
    );

    if (!exists) return errorResponse("Product not found", 404);

    await db
      .insert(ratings)
      .values({ userId, productId, rating })
      .onConflictDoUpdate({
        target: [ratings.productId, ratings.userId],
        set: { rating, updatedAt: new Date() },
      });

    revalidateTag(`rating-${productId}`, { expire: 0 });
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    console.log(error);
    return errorResponse("Could not load ratings", 500);
  }
}
