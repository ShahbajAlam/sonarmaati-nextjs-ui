"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, Package, User } from "lucide-react";
import Avatar from "./Avatar";

export default function UserMenu({ name, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e) {
      if (!menuRef.current.contains(e.target)) setOpen(false);
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex"
      >
        <Avatar name={name} />
      </button>

      {open && (
        <ul className="menu absolute right-0 top-full z-50 mt-0.5 w-48 rounded-xl bg-secondary shadow-xl gap-2 text-base-100">
          <li>
            <Link href="/profile" onClick={close}>
              <User size={16} /> My Profile
            </Link>
          </li>
          <li>
            <Link href="/" onClick={close}>
              <Package size={16} /> My Orders
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="text-error"
              onClick={() => {
                close();
                onLogout();
              }}
            >
              <LogOut size={16} /> Logout
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
