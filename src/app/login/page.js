"use client";

import React, { useState } from "react";
import Button from "@/components/Button";
import Input from "@/components/Input";
import PasswordInput from "@/components/PasswordInput";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

export default function Login() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          action: "login",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      // Persist user in Zustand
      setUser(data.user);

      // Redirect after successful login
      router.push("/");
    } catch (error) {
      console.error("Login error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="w-125 mx-auto p-10" onSubmit={handleLogin}>
      <Input
        id="email"
        label="Email"
        value={email}
        setValue={setEmail}
        placeholder="Enter your email"
        type="email"
        autoComplete="email"
        required
      />

      <PasswordInput
        id="password"
        label="Password"
        value={password}
        setValue={setPassword}
        placeholder="Enter your password"
        autoComplete="current-password"
      />

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

      <Button disabled={loading} type="submit">
        {loading ? "LOGGING IN..." : "LOGIN"}
      </Button>

      <p>
        Don't have an account? <Link href="/signup">Sign up</Link>
      </p>
    </form>
  );
}
