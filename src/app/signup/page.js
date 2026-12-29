"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import SendOTP from "@/components/auth/SendOTP";
import UserInfoForm from "@/components/auth/UserInfoForm";
import VerifyOTP from "@/components/auth/VerifyOTP";

export default function Signup() {
  const router = useRouter();
  const [loading, setLoading] = useState({
    sendOTP: false,
    verifyOTP: false,
    signup: false,
  });
  const [isOTPSent, setIsOTPSent] = useState(false);
  const [isOTPVerified, setIsOTPVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const setUser = useAuthStore((state) => state.setUser);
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

  useEffect(() => {
    if (resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendTimer]);

  async function handleSendOTP(event) {
    event.preventDefault();

    setSubmitted(true);
    if (!email || !isValidEmail) return;

    try {
      setError("");
      setLoading({ sendOTP: true, verifyOTP: false, signup: false });

      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.success) {
        setIsOTPSent(true);
        setResendTimer(data.resendAfter);
        setSubmitted(false);
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading({ sendOTP: false, verifyOTP: false, signup: false });
    }
  }

  async function handleVerifyOTP(event) {
    event.preventDefault();

    if (!otp) {
      setError("OTP is required.");
      return;
    }

    if (otp.length !== 6) {
      setError("OTP must be of 6 digits.");
      return;
    }

    try {
      setError("");
      setLoading({ sendOTP: false, verifyOTP: true, signup: false });

      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();

      console.log(data);

      if (data.success) {
        setIsOTPVerified(true);
        setSubmitted(false);
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading({ sendOTP: false, verifyOTP: false, signup: false });
    }
  }

  async function handleSignup(event) {
    event.preventDefault();

    setSubmitted(true);
    if (!name.trim() || !passwordRules.every((rule) => rule.valid)) return;

    try {
      setError("");
      setLoading({ sendOTP: false, verifyOTP: false, signup: true });

      const res = await fetch("/api/auth", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email,
          password,
          action: "register",
        }),
      });
      const data = await res.json();

      if (data.success) {
        setUser(data.user);
        router.push("/");
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading({ sendOTP: false, verifyOTP: false, signup: false });
    }
  }

  if (isOTPSent && !isOTPVerified)
    return (
      <VerifyOTP
        otp={otp}
        error={error}
        setOtp={setOtp}
        loading={loading}
        resendTimer={resendTimer}
        handleSendOTP={handleSendOTP}
        handleVerifyOTP={handleVerifyOTP}
      />
    );

  if (isOTPSent && isOTPVerified)
    return (
      <UserInfoForm
        error={error}
        handleSignup={handleSignup}
        loading={loading}
        name={name}
        setName={setName}
        password={password}
        setPassword={setPassword}
        submitted={submitted}
        passwordRules={passwordRules}
      />
    );

  return (
    <SendOTP
      email={email}
      setEmail={setEmail}
      error={error}
      handleSendOTP={handleSendOTP}
      isValidEmail={isValidEmail}
      loading={loading}
      submitted={submitted}
    />
  );
}
