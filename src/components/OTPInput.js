"use client";

import { useEffect, useRef } from "react";

const OTP_LENGTH = 6;

export default function OTPInput({ value = "", setValue, className = "" }) {
  const inputRefs = useRef([]);

  useEffect(function () {
    inputRefs.current[0]?.focus();
  }, []);

  function handleChange(event, index) {
    const digit = event.target.value.replace(/\D/g, "").slice(-1);

    const otp = value.split("");
    otp[index] = digit;

    setValue(otp.join("").slice(0, OTP_LENGTH));

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(event, index) {
    if (event.key === "Backspace") {
      event.preventDefault();

      const otp = value.split("");

      if (otp[index]) {
        otp[index] = "";
        setValue(otp.join(""));
      }

      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event) {
    event.preventDefault();

    const pastedValue = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    setValue(pastedValue);

    const nextIndex = Math.min(pastedValue.length, OTP_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();
  }

  return (
    <div className={`flex w-full justify-center gap-3 ${className}`}>
      {Array.from({ length: OTP_LENGTH }).map(function (_, index) {
        return (
          <input
            key={index}
            ref={function (element) {
              inputRefs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={value[index] || ""}
            onChange={function (event) {
              handleChange(event, index);
            }}
            onKeyDown={function (event) {
              handleKeyDown(event, index);
            }}
            onPaste={handlePaste}
            className="h-12 w-12 rounded-sm border-2 border-gray-300 text-center text-xl font-semibold outline-none transition-all focus:border-gray-900"
            aria-label={`OTP digit ${index + 1}`}
            autoComplete="one-time-code"
          />
        );
      })}
    </div>
  );
}
