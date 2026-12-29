"use client";

import { useToastStore } from "@/store/useToastStore";

export default function Toast() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div className="toast toast-center z-50 w-full" role="status">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`alert w-full justify-center rounded-md ${toast.type === "success" ? "alert-success" : "alert-info"}`}
        >
          <span className="text-center font-bold">{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
