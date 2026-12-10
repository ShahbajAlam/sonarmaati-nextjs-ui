import { NextResponse } from "next/server";
import { redis } from "@/utils/redis";
import { hashOTP, compareOTPHash } from "@/utils/otp";

export async function POST(request) {
  try {
    const { email: rawEmail, otp } = await request.json();

    const email = rawEmail?.trim().toLowerCase();

    if (!email || typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { message: "Invalid email or OTP." },
        { status: 400 },
      );
    }

    const key = `otp:verification:${email}`;
    const storedData = await redis.get(key);

    if (!storedData) {
      return NextResponse.json(
        { message: "OTP expired or not found." },
        { status: 400 },
      );
    }

    const record =
      typeof storedData === "string" ? JSON.parse(storedData) : storedData;

    if (record.attempts >= 5) {
      await redis.del(key);

      return NextResponse.json(
        { message: "Too many incorrect attempts. Request a new OTP." },
        { status: 429 },
      );
    }

    const submittedHash = hashOTP(email, otp);

    if (!compareOTPHash(record.hash, submittedHash)) {
      record.attempts += 1;

      if (record.attempts >= 5) {
        await redis.del(key);
      } else {
        // Preserve the remaining TTL
        const ttl = await redis.ttl(key);

        if (ttl > 0) {
          await redis.set(key, JSON.stringify(record), { ex: ttl });
        }
      }

      return NextResponse.json({ message: "Incorrect OTP." }, { status: 400 });
    }

    // OTP is valid: mark email as verified
    await redis.set(`otp:verified:${email}`, "1", { ex: 10 * 60 });

    // OTP is valid: consume it
    await redis.del(key);

    return NextResponse.json({
      success: true,
      verified: true,
      message: "Email verified successfully.",
    });
  } catch (error) {
    console.error("Verify OTP error:", error);

    return NextResponse.json(
      { message: "Unable to verify OTP." },
      { status: 500 },
    );
  }
}
