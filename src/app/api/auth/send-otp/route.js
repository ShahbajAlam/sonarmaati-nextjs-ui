import { NextResponse } from "next/server";
import { redis } from "@/utils/redis";
import { otpRateLimit } from "@/utils/rateLimit";
import transporter from "@/utils/mailer";
import { generateOTP, hashOTP } from "@/utils/otp";

export async function POST(request) {
  let email;
  let cooldownKey;

  try {
    const body = await request.json();
    email = body.email?.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Invalid email address" },
        { status: 400 },
      );
    }

    // IP-based rate limiting
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

    const { success } = await otpRateLimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { message: "Too many requests. Try again later." },
        { status: 429 },
      );
    }

    // Five-minute email cooldown
    cooldownKey = `otp:cooldown:${email}`;

    const cooldown = await redis.set(cooldownKey, "1", {
      nx: true,
      ex: 5 * 60,
    });

    if (cooldown !== "OK") {
      return NextResponse.json(
        { message: "Please wait 5 minutes before requesting another OTP." },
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
      { message: "Unable to send OTP. Please try again." },
      { status: 500 },
    );
  }
}
