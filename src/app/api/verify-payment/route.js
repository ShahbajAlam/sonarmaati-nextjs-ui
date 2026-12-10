import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { cookies } from "next/headers";

import { db } from "@/database/index";
import { users, orders } from "@/database/schema";
import { eq, and } from "drizzle-orm";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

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

    // Validate JWT payload
    if (
      typeof decoded !== "object" ||
      typeof decoded.userId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        decoded.userId,
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid session." },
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

    // 3. Validate payment fields
    const body = await req.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 },
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (
      typeof razorpay_order_id !== "string" ||
      !razorpay_order_id.trim() ||
      typeof razorpay_payment_id !== "string" ||
      !razorpay_payment_id.trim() ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return NextResponse.json(
        { success: false, message: "Missing or invalid payment details." },
        { status: 400 },
      );
    }

    // 4. Find the order in Neon and verify ownership
    const [savedOrder] = await db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.razorpayOrderId, razorpay_order_id),
          eq(orders.userId, user.id),
        ),
      )
      .limit(1);

    if (!savedOrder) {
      return NextResponse.json(
        { success: false, message: "Order not found or unauthorized." },
        { status: 404 },
      );
    }

    // 5. Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(razorpay_signature, "hex");

    if (
      expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)
    ) {
      return NextResponse.json(
        { success: false, message: "Payment signature mismatch." },
        { status: 400 },
      );
    }

    // 6. Fetch Razorpay order
    const razorpayOrder = await razorpay.orders.fetch(razorpay_order_id);

    // Confirm Razorpay order matches our saved order
    if (
      razorpayOrder.id !== savedOrder.razorpayOrderId ||
      razorpayOrder.amount !== savedOrder.amountPaise ||
      razorpayOrder.currency !== savedOrder.currency
    ) {
      return NextResponse.json(
        { success: false, message: "Order amount or currency mismatch." },
        { status: 400 },
      );
    }

    // 7. Fetch Razorpay payment
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== savedOrder.amountPaise ||
      payment.currency !== savedOrder.currency
    ) {
      return NextResponse.json(
        { success: false, message: "Payment details do not match the order." },
        { status: 400 },
      );
    }

    // 8. Handle payment that is not captured yet
    if (payment.status !== "captured") {
      return NextResponse.json({
        success: true,
        verified: true,
        paid: false,
        payment_status: payment.status,
        order_id: razorpay_order_id,
        payment_id: payment.id,
        message: "Payment is not captured yet.",
      });
    }

    // 9. Handle already-paid orders (idempotency)
    if (savedOrder.status === "paid") {
      if (savedOrder.razorpayPaymentId === payment.id) {
        return NextResponse.json({
          success: true,
          verified: true,
          paid: true,
          payment_status: payment.status,
          order_id: razorpay_order_id,
          payment_id: payment.id,
          message: "Payment already verified.",
        });
      }

      return NextResponse.json(
        { success: false, message: "This order has already been paid." },
        { status: 409 },
      );
    }

    // 10. Update order in Neon
    const [updatedOrder] = await db
      .update(orders)
      .set({
        razorpayPaymentId: payment.id,
        status: "paid",
      })
      .where(
        and(
          eq(orders.id, savedOrder.id),
          eq(orders.userId, user.id),
          eq(orders.status, "pending"),
        ),
      )
      .returning({
        id: orders.id,
        status: orders.status,
        razorpayPaymentId: orders.razorpayPaymentId,
      });

    // Handle concurrent verification requests
    if (!updatedOrder) {
      const [latestOrder] = await db
        .select({
          status: orders.status,
          razorpayPaymentId: orders.razorpayPaymentId,
        })
        .from(orders)
        .where(eq(orders.id, savedOrder.id))
        .limit(1);

      if (
        latestOrder?.status === "paid" &&
        latestOrder.razorpayPaymentId === payment.id
      ) {
        return NextResponse.json({
          success: true,
          verified: true,
          paid: true,
          payment_status: payment.status,
          order_id: razorpay_order_id,
          payment_id: payment.id,
          message: "Payment already verified.",
        });
      }

      return NextResponse.json(
        { success: false, message: "Order could not be updated." },
        { status: 409 },
      );
    }

    // 11. Return success
    return NextResponse.json({
      success: true,
      verified: true,
      paid: true,
      payment_status: payment.status,
      order_id: razorpay_order_id,
      payment_id: payment.id,
      message: "Payment successful.",
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    if (error.statusCode === 401) {
      return NextResponse.json(
        { success: false, message: "Razorpay authentication failed." },
        { status: 401 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to verify payment." },
      { status: 500 },
    );
  }
}
