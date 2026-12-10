import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { cookies } from "next/headers";

import { db } from "@/database/index";
import { users, orders } from "@/database/schema";
import { eq } from "drizzle-orm";
import { client } from "@/sanity/client";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PRODUCT_QUERY = `*[
  _type == "product" &&
  _id == $id &&
  slug.current == $slug
][0] {
  _id,
  title,
  price,
  "slug": slug.current
}`;

export async function POST(req) {
  try {
    // 1. Authenticate user
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please login to continue." },
        { status: 401 },
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        { success: false, message: "Session expired. Please login again." },
        { status: 401 },
      );
    }

    // 2. Confirm user exists in Neon
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, decoded.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found. Please login again." },
        { status: 401 },
      );
    }

    // 3. Validate request
    const body = await req.json();
    const { productId, slug, quantity = 1 } = body;

    if (
      typeof productId !== "string" ||
      !productId.trim() ||
      typeof slug !== "string" ||
      !slug.trim() ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order details." },
        { status: 400 },
      );
    }

    // 4. Fetch product from Sanity
    const product = await client.fetch(PRODUCT_QUERY, {
      id: productId,
      slug,
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 },
      );
    }

    const price = Number(product.price);

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid product price." },
        { status: 400 },
      );
    }

    // 5. Calculate amount in paise
    const unitPricePaise = Math.round(price * 100);
    const amount = unitPricePaise * quantity;

    if (!Number.isSafeInteger(amount) || amount < 100) {
      return NextResponse.json(
        { success: false, message: "Invalid payment amount." },
        { status: 400 },
      );
    }

    // 6. Create Razorpay order
    const receipt = `sm_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;

    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt,
      notes: {
        userId: user.id,
        productId: product._id,
        quantity: String(quantity),
      },
    });

    // 7. Save order in Neon
    const [savedOrder] = await db
      .insert(orders)
      .values({
        userId: user.id,
        razorpayOrderId: razorpayOrder.id,
        productId: product._id,
        productTitle: product.title,
        productSlug: product.slug,
        quantity,
        unitPricePaise,
        amountPaise: amount,
        currency: "INR",
        status: "pending",
      })
      .returning({
        id: orders.id,
      });

    // 8. Return order details
    return NextResponse.json({
      success: true,
      order_id: razorpayOrder.id,
      internal_order_id: savedOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create order error:", error);

    if (error.statusCode === 401) {
      return NextResponse.json(
        { success: false, message: "Razorpay authentication failed." },
        { status: 401 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to create order." },
      { status: 500 },
    );
  }
}
