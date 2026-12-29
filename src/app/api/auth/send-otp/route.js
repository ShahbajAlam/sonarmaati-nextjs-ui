import { NextResponse } from "next/server";
import { redis } from "@/utils/redis";
import { otpRateLimit } from "@/utils/rateLimit";
import transporter from "@/utils/mailer";
import { generateOTP, hashOTP } from "@/utils/otp";
import { db } from "@/database/index";
import { users } from "@/database/schema";
import { eq } from "drizzle-orm";

export async function POST(request) {
  let email;
  let cooldownKey;

  try {
    const body = await request.json();
    email = body.email?.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email address" },
        { status: 400 },
      );
    }

    // IP-based rate limiting
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

    const { success } = await otpRateLimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { success: false, message: "Too many requests. Try again later." },
        { status: 429 },
      );
    }

    // Check whether email is already registered
    const [existingUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists. Please sign in.",
        },
        { status: 409 },
      );
    }

    // Two-minute email cooldown
    cooldownKey = `otp:cooldown:${email}`;

    const cooldown = await redis.set(cooldownKey, "1", {
      nx: true,
      ex: 2 * 60,
    });

    if (cooldown !== "OK") {
      return NextResponse.json(
        {
          success: false,
          message: "Please wait 2 minutes before requesting another OTP.",
        },
        { status: 429 },
      );
    }

    const otp = generateOTP();
    const otpHash = hashOTP(email, otp);

    // Store OTP for five minutes
    await redis.set(
      `otp:verification:${email}`,
      JSON.stringify({
        hash: otpHash,
        attempts: 0,
      }),
      { ex: 5 * 60 },
    );

    await transporter.sendMail({
      from: `"Sonar Maati" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Your Sonar Maati verification code",
      html: `
        <div style="font-family:Arial,sans-serif">
          <h2>Verify your email</h2>
          <p>Your Sonar Maati verification code is:</p>
          <h1 style="letter-spacing:8px">${otp}</h1>
          <p>This code expires in 5 minutes.</p>
          <p>If you didn't request this code, ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully.",
      resendAfter: 120,
    });
  } catch (error) {
    console.error("Send OTP error:", error);

    // Release cooldown if sending failed
    if (cooldownKey) {
      await redis.del(cooldownKey).catch(() => {});
    }

    if (email) {
      await redis.del(`otp:verification:${email}`).catch(() => {});
    }

    return NextResponse.json(
      { success: false, message: "Unable to send OTP. Please try again." },
      { status: 500 },
    );
  }
}
