import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { db } from "@/database/index";
import { users } from "@/database/schema";
import { eq } from "drizzle-orm";
import { redis } from "@/utils/redis";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { action, name, email: rawEmail, password } = await request.json();

    const email =
      typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (
      !["register", "login"].includes(action) ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid input details." },
        { status: 400 },
      );
    }

    // REGISTER
    if (action === "register") {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return NextResponse.json(
          { success: false, message: "Please provide a valid name." },
          { status: 400 },
        );
      }

      const verified = await redis.get(`otp:verified:${email}`);

      if (!verified) {
        return NextResponse.json(
          { success: false, message: "Please verify your email first." },
          { status: 403 },
        );
      }

      // Check existing user
      const existingUser = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingUser.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message: "An account with this email already exists.",
          },
          { status: 409 },
        );
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const [user] = await db
        .insert(users)
        .values({
          name: name.trim(),
          email,
          password: hashedPassword,
        })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
        });

      await redis.del(`otp:verified:${email}`);

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      const response = NextResponse.json(
        {
          success: true,
          message: "Registration successful.",
          user,
        },
        { status: 201 },
      );

      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    }

    // LOGIN
    if (action === "login") {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!user) {
        return NextResponse.json(
          { success: false, message: "Invalid email or password." },
          { status: 401 },
        );
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return NextResponse.json(
          { success: false, message: "Invalid email or password." },
          { status: 401 },
        );
      }

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      const response = NextResponse.json({
        success: true,
        message: "Login successful.",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });

      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    }
  } catch (error) {
    console.error("Authentication error:", error);

    // PostgreSQL unique constraint violation
    if (error.code === "23505") {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
