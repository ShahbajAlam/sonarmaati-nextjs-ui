"use client";

import Link from "next/link";
import React, { useState } from "react";
import PasswordInput from "@/components/auth/PasswordInput";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { Loader, Check, X } from "lucide-react";
import EmailInput from "@/components/auth/EmailInput";

export default function Login() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordRules = [
    {
      label: "At least 6 characters",
      valid: password.length >= 6,
    },
    {
      label: "At least one letter",
      valid: /[a-zA-Z]/.test(password),
    },
    {
      label: "At least one number",
      valid: /\d/.test(password),
    },
    {
      label: "At least one special character",
      valid: /[^a-zA-Z0-9]/.test(password),
    },
  ];
  const isValidPassword = passwordRules.every((rule) => rule.valid);

  async function handleLogin(event) {
    event.preventDefault();

    setSubmitted(true);
    if (!email || !password || !isValidEmail || !isValidPassword) {
      return;
    }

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

      setUser(data.user);

      router.push("/");
    } catch (error) {
      console.error("Login error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 px-5 flex justify-center items-center">
      <form
        className="w-full flex flex-col gap-3 px-5 py-10 rounded-2xl shadow-[0_0_35px_rgba(100,116,139,0.15)]"
        onSubmit={handleLogin}
      >
        <h2 className="text-2xl font-bold text-center mb-2">Login</h2>
        <EmailInput email={email} setEmail={setEmail} />

        {(email.length > 0 || submitted) && !isValidEmail && (
          <p className="text-red-600 text-sm">
            {!email
              ? "Email is required."
              : "Please enter a valid email address."}
          </p>
        )}

        <PasswordInput password={password} setPassword={setPassword} />

        {submitted && !password && (
          <p className="text-red-600 text-sm">Password is required.</p>
        )}

        {password.length > 0 && (
          <div className="flex flex-col gap-1 text-sm">
            {passwordRules.map((rule) => (
              <div
                key={rule.label}
                className={`flex items-center gap-2 ${
                  rule.valid ? "text-green-600" : "text-red-600"
                }`}
              >
                {rule.valid ? <Check size={15} /> : <X size={15} />}
                <span>{rule.label}</span>
              </div>
            ))}
          </div>
        )}

        <button
          className="btn btn-primary text-lg"
          disabled={loading}
          type="submit"
        >
          {loading ? <Loader className="animate-spin" /> : "LOGIN"}
        </button>

        <button
          className="btn btn-soft btn-secondary text-lg"
          type="button"
          disabled={loading}
          onClick={() => {
            setEmail("");
            setPassword("");
            setError("");
            setSubmitted(false);
          }}
        >
          RESET
        </button>

        <p>
          Don't have an account?{" "}
          <Link href="/signup" className="font-bold">
            Sign up
          </Link>
        </p>

        {error && <p className="text-error text-sm">{error}</p>}
      </form>
    </div>
  );
}
