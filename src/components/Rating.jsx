"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export default function Rating({
  value,
  defaultValue = 0,
  onChange,
  readOnly = false,
  max = 5,
  step = 0.1,
  size = 24,
}) {
  const [internal, setInternal] = useState(defaultValue);
  const current = Math.min(max, Math.max(0, value ?? internal));

  function handleChange(e) {
    const next = Number(e.target.value);
    setInternal(next);
    onChange?.(next);
  }

  return (
    <div
      className="relative inline-flex rounded has-focus-visible:outline-2 has-focus-visible:outline-primary"
      {...(readOnly && {
        role: "img",
        "aria-label": `${current} out of ${max} stars`,
      })}
    >
      {Array.from({ length: max }, (_, i) => {
        const fill = Math.min(1, Math.max(0, current - i)) * 100;

        return (
          <span
            key={i}
            aria-hidden="true"
            className="relative inline-block px-0.5"
          >
            <Star size={size} className="fill-base-300 text-base-300" />
            <span
              className="absolute inset-y-0 left-0.5 overflow-hidden"
              style={{ width: (size * fill) / 100 }}
            >
              <Star
                size={size}
                className="max-w-none fill-orange-400 text-orange-400"
              />
            </span>
          </span>
        );
      })}

      {!readOnly && (
        <input
          type="range"
          min={0}
          max={max}
          step={step}
          value={current}
          onChange={handleChange}
          aria-label="Rating"
          aria-valuetext={`${current} out of ${max} stars`}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
        />
      )}
    </div>
  );
}
