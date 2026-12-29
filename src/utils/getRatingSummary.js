import { avg, count, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/database/index";
import { ratings } from "@/database/schema";

export async function getRatingSummary(productId) {
  "use cache";
  cacheTag(`rating-${productId}`);
  cacheLife("minutes");

  const [row] = await db
    .select({ average: avg(ratings.rating), count: count() })
    .from(ratings)
    .where(eq(ratings.productId, productId));

  return { average: Number(row.average ?? 0), count: row.count };
}
