"use client";

import { useAuthStore } from "@/store/useAuthStore";
import Button from "./Button";
import Link from "next/link";

export default function Navbar() {
  const { user, isLoggedIn, isLoading, logout } = useAuthStore();

  async function handleLogout() {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
    });
    const data = await res.json();
    console.log(data);
    logout();
  }

  return (
    <nav className="px-10 py-4 flex justify-between items-center">
      <Link href="/">
        <h1>Sonar Maati</h1>
      </Link>
      <div>
        {!isLoading && isLoggedIn && (
          <div className="flex items-center w-100 mx-auto">
            <h3>Welcome, {user.name}</h3>
            <Button onClick={handleLogout}>Logout</Button>
          </div>
        )}
        {!isLoading && !isLoggedIn && <Link href="/login">Login</Link>}
      </div>
    </nav>
  );
}
