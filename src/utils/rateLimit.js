import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

export const otpRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 h"),
  prefix: "otp-ip-limit",
});
