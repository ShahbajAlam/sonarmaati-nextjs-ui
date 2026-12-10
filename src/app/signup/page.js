"use client";

import Button from "@/components/Button";
import Input from "@/components/Input";
import OTPInput from "@/components/OTPInput";
import PasswordInput from "@/components/PasswordInput";
import { useAuthStore } from "@/store/useAuthStore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

export default function Temp() {
  const router = useRouter();
  const [loading, setLoading] = useState({
    sendOTP: false,
    verifyOTP: false,
    signup: false,
  });
  const [isOTPSent, setIsOTPSent] = useState(false);
  const [isOTPVerified, setIsOTPVerified] = useState(false);
  const [email, setEmail] = useState("fidesina.vudoleni-94654@yopmail.com");
  const [otp, setOtp] = useState("");

  const [name, setName] = useState("Naheed");
  const [password, setPassword] = useState("Qwerty@123");

  const setUser = useAuthStore((state) => state.setUser);

  async function handleSendOTP(event) {
    event.preventDefault();

    try {
      setLoading({ sendOTP: true, verifyOTP: false, signup: false });

      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      console.log(data);
      if (data.success) {
        setIsOTPSent(true);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading({ sendOTP: false, verifyOTP: false, signup: false });
    }
  }

  async function handleVerifyOTP(event) {
    event.preventDefault();

    try {
      setLoading({ sendOTP: false, verifyOTP: true, signup: false });

      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      console.log(data);
      if (data.success) {
        setIsOTPVerified(true);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading({ sendOTP: false, verifyOTP: false, signup: false });
    }
  }

  async function handleSignup(event) {
    event.preventDefault();

    try {
      setLoading({ sendOTP: false, verifyOTP: false, signup: true });

      const res = await fetch("/api/auth", {
        method: "POST",
        body: JSON.stringify({ name, email, password, action: "register" }),
      });
      const data = await res.json();
      console.log(data);
      if (data.success) {
        setUser(data.user);
        router.push("/");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading({ sendOTP: false, verifyOTP: false, signup: false });
    }
  }

  console.table([isOTPSent, isOTPVerified]);

  if (isOTPSent && !isOTPVerified)
    return (
      <form className="w-125 mx-auto p-10" onSubmit={handleVerifyOTP}>
        <OTPInput value={otp} setValue={setOtp} />
        <Button disabled={loading.sendOTP} type="submit">
          VERIFY OTP
        </Button>
      </form>
    );

  if (isOTPSent && isOTPVerified)
    return (
      <form className="w-125 mx-auto p-10" onSubmit={handleSignup}>
        <Input
          label="Name"
          id="name"
          value={name}
          setValue={setName}
          placeholder="Enter your name"
        />
        <PasswordInput
          label="Password"
          id="password"
          value={password}
          setValue={setPassword}
          placeholder="Enter password"
        />
        <Button disabled={loading.signup} type="submit">
          SIGN UP
        </Button>
      </form>
    );

  return (
    <form className="w-125 mx-auto p-10" onSubmit={handleSendOTP}>
      <Input
        id="name"
        label="Name"
        value={email}
        setValue={setEmail}
        autoComplete="off"
        required
        type="email"
      />
      <Button disabled={loading.sendOTP} type="submit">
        GET OTP
      </Button>
      <p>
        Already registered? Go to <Link href="/login">Login</Link> page
      </p>
    </form>
  );
}
