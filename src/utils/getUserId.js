import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function getUserId() {
  const token = (await cookies()).get("auth-token")?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId ?? null;
  } catch {
    return null;
  }
}
