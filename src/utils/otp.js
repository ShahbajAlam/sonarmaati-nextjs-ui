import crypto from "crypto";

export function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOTP(email, otp) {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(`${email}:${otp}`)
    .digest("hex");
}

export function compareOTPHash(a, b) {
  const first = Buffer.from(a, "hex");
  const second = Buffer.from(b, "hex");

  return (
    first.length === second.length && crypto.timingSafeEqual(first, second)
  );
}
